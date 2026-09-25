using CRM.Api.Services.Accounting;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;

namespace CRM.Api.Services.Accounting
{
    public class RecurringBillingWorker : BackgroundService
    {
        private readonly IServiceProvider _serviceProvider;
        private readonly ILogger<RecurringBillingWorker> _logger;

        public RecurringBillingWorker(IServiceProvider serviceProvider, ILogger<RecurringBillingWorker> logger)
        {
            _serviceProvider = serviceProvider;
            _logger = logger;
        }

        protected override async Task ExecuteAsync(CancellationToken stoppingToken)
        {
            _logger.LogInformation("Recurring Billing Worker starting.");

            while (!stoppingToken.IsCancellationRequested)
            {
                _logger.LogInformation("Processing recurring billing at: {time}", DateTimeOffset.Now);

                using (var scope = _serviceProvider.CreateScope())
                {
                    var subscriptionService = scope.ServiceProvider.GetRequiredService<ISubscriptionService>();
                    try
                    {
                        await subscriptionService.ProcessDueInvoicesAsync();
                    }
                    catch (Exception ex)
                    {
                        _logger.LogError(ex, "Error processing recurring billing");
                    }
                }

                // Run once every 24 hours
                await Task.Delay(TimeSpan.FromHours(24), stoppingToken);
            }

            _logger.LogInformation("Recurring Billing Worker stopping.");
        }
    }
}
