using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using CRM.Api.Data;
using CRM.Api.DTOs;
using CRM.Api.Models;

namespace CRM.Api.Services
{
    public class CurrencyService : ICurrencyService
    {
        private readonly ApplicationDbContext _context;
        private readonly ITenantContext _tenantContext;

        public CurrencyService(ApplicationDbContext context, ITenantContext tenantContext)
        {
            _context = context;
            _tenantContext = tenantContext;
        }

        private CurrencyDto MapToDto(Currency c)
        {
            return new CurrencyDto
            {
                Id = c.Id,
                TenantId = c.TenantId,
                Code = c.Code,
                Symbol = c.Symbol,
                FullName = c.FullName,
                DecimalPlaces = c.DecimalPlaces,
                ExchangeRate = c.ExchangeRate,
                SubunitType = c.SubunitType,
                IsBaseCurrency = c.IsBaseCurrency,
                IsActive = c.IsActive
            };
        }

        public async Task<IEnumerable<CurrencyDto>> GetAllCurrenciesAsync()
        {
            var tenantId = _tenantContext.TenantId ?? 1;

            var currencies = await _context.Currencies
                .Where(c => c.TenantId == tenantId)
                .OrderByDescending(c => c.IsBaseCurrency)
                .ThenBy(c => c.Code)
                .ToListAsync();

            if (!currencies.Any())
            {
                // Seed default currencies if none exist
                await SeedDefaultCurrenciesAsync();
                currencies = await _context.Currencies
                    .Where(c => c.TenantId == tenantId)
                    .OrderByDescending(c => c.IsBaseCurrency)
                    .ThenBy(c => c.Code)
                    .ToListAsync();
            }

            return currencies.Select(MapToDto);
        }

        public async Task<CurrencyDto?> GetCurrencyByIdAsync(int id)
        {
            var tenantId = _tenantContext.TenantId ?? 1;
            var currency = await _context.Currencies
                .FirstOrDefaultAsync(c => c.Id == id && c.TenantId == tenantId);
            return currency == null ? null : MapToDto(currency);
        }

        public async Task<CurrencyDto> CreateCurrencyAsync(CreateCurrencyDto dto)
        {
            var currency = new Currency
            {
                TenantId = _tenantContext.TenantId ?? 0,
                Code = dto.Code,
                Symbol = dto.Symbol,
                FullName = dto.FullName,
                DecimalPlaces = dto.DecimalPlaces,
                ExchangeRate = dto.ExchangeRate,
                SubunitType = dto.SubunitType,
                IsBaseCurrency = dto.IsBaseCurrency,
                IsActive = dto.IsActive
            };

            if (currency.IsBaseCurrency)
            {
                await ClearOtherBaseCurrenciesAsync(currency.TenantId);
                currency.ExchangeRate = 1.0m; // Base currency is always 1.0
            }

            _context.Currencies.Add(currency);
            await _context.SaveChangesAsync();

            return MapToDto(currency);
        }

        public async Task<CurrencyDto?> UpdateCurrencyAsync(int id, UpdateCurrencyDto dto)
        {
            var tenantId = _tenantContext.TenantId ?? 1;
            var currency = await _context.Currencies
                .FirstOrDefaultAsync(c => c.Id == id && c.TenantId == tenantId);

            if (currency == null) return null;

            currency.Code = dto.Code;
            currency.Symbol = dto.Symbol;
            currency.FullName = dto.FullName;
            currency.DecimalPlaces = dto.DecimalPlaces;
            currency.ExchangeRate = dto.ExchangeRate;
            currency.SubunitType = dto.SubunitType;
            currency.IsActive = dto.IsActive;

            if (dto.IsBaseCurrency && !currency.IsBaseCurrency)
            {
                await ClearOtherBaseCurrenciesAsync(currency.TenantId);
                currency.IsBaseCurrency = true;
                currency.ExchangeRate = 1.0m;
            }
            else if (!dto.IsBaseCurrency && currency.IsBaseCurrency)
            {
                currency.IsBaseCurrency = false;
            }

            await _context.SaveChangesAsync();
            return MapToDto(currency);
        }

        public async Task<bool> DeleteCurrencyAsync(int id)
        {
            var tenantId = _tenantContext.TenantId ?? 1;
            var currency = await _context.Currencies
                .FirstOrDefaultAsync(c => c.Id == id && c.TenantId == tenantId);

            if (currency == null || currency.IsBaseCurrency) return false;

            _context.Currencies.Remove(currency);
            await _context.SaveChangesAsync();
            return true;
        }

        public async Task<bool> SetBaseCurrencyAsync(int id)
        {
            var tenantId = _tenantContext.TenantId ?? 1;
            var currency = await _context.Currencies
                .FirstOrDefaultAsync(c => c.Id == id && c.TenantId == tenantId);

            if (currency == null) return false;

            await ClearOtherBaseCurrenciesAsync(currency.TenantId);
            
            currency.IsBaseCurrency = true;
            currency.ExchangeRate = 1.0m;
            
            await _context.SaveChangesAsync();
            return true;
        }

        private async Task ClearOtherBaseCurrenciesAsync(int tenantId)
        {
            var existingBase = await _context.Currencies
                .Where(c => c.IsBaseCurrency)
                .ToListAsync();

            foreach (var b in existingBase)
            {
                b.IsBaseCurrency = false;
            }
        }

        public async Task SeedDefaultCurrenciesAsync()
        {
            var tenantId = _tenantContext.TenantId ?? 1;

            var defaultCurrencies = new List<Currency>
            {
                new Currency { TenantId = tenantId, Code = "USD", Symbol = "$", FullName = "US Dollar", DecimalPlaces = 2, ExchangeRate = 1.0m, SubunitType = "Cents", IsBaseCurrency = true, IsActive = true },
                new Currency { TenantId = tenantId, Code = "INR", Symbol = "₹", FullName = "Indian Rupee", DecimalPlaces = 2, ExchangeRate = 83.0m, SubunitType = "Paise", IsBaseCurrency = false, IsActive = true },
                new Currency { TenantId = tenantId, Code = "AED", Symbol = "د.إ", FullName = "UAE Dirham", DecimalPlaces = 2, ExchangeRate = 3.67m, SubunitType = "Fils", IsBaseCurrency = false, IsActive = true },
                new Currency { TenantId = tenantId, Code = "SAR", Symbol = "ر.س", FullName = "Saudi Riyal", DecimalPlaces = 2, ExchangeRate = 3.75m, SubunitType = "Halalas", IsBaseCurrency = false, IsActive = true },
                new Currency { TenantId = tenantId, Code = "QAR", Symbol = "ر.ق", FullName = "Qatari Riyal", DecimalPlaces = 2, ExchangeRate = 3.64m, SubunitType = "Dirhams", IsBaseCurrency = false, IsActive = true },
                new Currency { TenantId = tenantId, Code = "KWD", Symbol = "د.ك", FullName = "Kuwaiti Dinar", DecimalPlaces = 3, ExchangeRate = 0.31m, SubunitType = "Fils", IsBaseCurrency = false, IsActive = true },
                new Currency { TenantId = tenantId, Code = "OMR", Symbol = "ر.ع.", FullName = "Omani Rial", DecimalPlaces = 3, ExchangeRate = 0.38m, SubunitType = "Baisa", IsBaseCurrency = false, IsActive = true },
                new Currency { TenantId = tenantId, Code = "BHD", Symbol = ".د.ب", FullName = "Bahraini Dinar", DecimalPlaces = 3, ExchangeRate = 0.38m, SubunitType = "Fils", IsBaseCurrency = false, IsActive = true }
            };

            _context.Currencies.AddRange(defaultCurrencies);
            await _context.SaveChangesAsync();
        }
    }
}
