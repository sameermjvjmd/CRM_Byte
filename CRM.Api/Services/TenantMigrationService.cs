using Microsoft.EntityFrameworkCore;
using CRM.Api.Data;

namespace CRM.Api.Services
{
    /// <summary>
    /// A background hosted service that automatically runs EF Core migrations
    /// against ALL tenant databases on API startup.
    /// This ensures every tenant database is always up-to-date with the latest schema.
    /// </summary>
    public class TenantMigrationService : IHostedService
    {
        private readonly IServiceProvider _serviceProvider;
        private readonly ILogger<TenantMigrationService> _logger;

        public TenantMigrationService(IServiceProvider serviceProvider, ILogger<TenantMigrationService> logger)
        {
            _serviceProvider = serviceProvider;
            _logger = logger;
        }

        public async Task StartAsync(CancellationToken cancellationToken)
        {
            _logger.LogInformation("TenantMigrationService: Starting auto-migration for all tenant databases...");

            try
            {
                await MigrateAllTenantsAsync(cancellationToken);
            }
            catch (Exception ex)
            {
                // Migration failures must NEVER crash the API startup.
                // The main app should still come up even if some tenant DBs fail to migrate.
                _logger.LogError(ex, "TenantMigrationService: Auto-migration encountered a critical error on startup. API will still start.");
            }
        }

        public Task StopAsync(CancellationToken cancellationToken) => Task.CompletedTask;

        /// <summary>
        /// Iterates through all active tenants in the Master DB and applies
        /// pending EF Core migrations to each tenant's dedicated database.
        /// </summary>
        public async Task MigrateAllTenantsAsync(CancellationToken cancellationToken = default)
        {
            using var scope = _serviceProvider.CreateScope();
            var masterContext = scope.ServiceProvider.GetRequiredService<MasterDbContext>();

            List<(int Id, string Subdomain, string? ConnectionString, string DatabaseName)> tenants;

            try
            {
                tenants = await masterContext.Tenants
                    .Where(t => t.Status != "Cancelled")
                    .Select(t => new ValueTuple<int, string, string?, string>(t.Id, t.Subdomain, t.ConnectionString, t.DatabaseName))
                    .ToListAsync(cancellationToken);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "TenantMigrationService: Failed to fetch tenants from Master DB.");
                return;
            }

            _logger.LogInformation("TenantMigrationService: Found {Count} active tenant(s) to migrate.", tenants.Count);

            var tenantService = scope.ServiceProvider.GetRequiredService<ITenantService>();

            int succeeded = 0, failed = 0;

            foreach (var (id, subdomain, connectionString, databaseName) in tenants)
            {
                if (cancellationToken.IsCancellationRequested) break;

                var connStr = connectionString ?? tenantService.BuildConnectionString(databaseName);

                try
                {
                    await MigrateSingleTenantAsync(subdomain, connStr);
                    succeeded++;
                }
                catch (Exception ex)
                {
                    _logger.LogError(ex, "TenantMigrationService: Migration FAILED for tenant '{Subdomain}' (DB: {DatabaseName})", subdomain, databaseName);
                    failed++;
                }
            }

            _logger.LogInformation(
                "TenantMigrationService: Migration complete. ✅ {Succeeded} succeeded, ❌ {Failed} failed.",
                succeeded, failed);
        }

        /// <summary>
        /// Applies pending migrations to a single tenant's database.
        /// If the database doesn't exist yet, it will be created automatically.
        /// </summary>
        public async Task MigrateSingleTenantAsync(string subdomain, string connectionString)
        {
            _logger.LogInformation("TenantMigrationService: Migrating tenant '{Subdomain}'...", subdomain);

            var optionsBuilder = new DbContextOptionsBuilder<ApplicationDbContext>();
            optionsBuilder.UseSqlServer(connectionString);

            using var tenantDbContext = new ApplicationDbContext(optionsBuilder.Options);

            // This creates the DB if it doesn't exist, then applies all pending migrations
            await tenantDbContext.Database.MigrateAsync();

            _logger.LogInformation("TenantMigrationService: ✅ Tenant '{Subdomain}' migrated successfully.", subdomain);
        }
    }
}
