using System.Collections.Generic;
using System.Threading.Tasks;
using CRM.Api.DTOs;

namespace CRM.Api.Services
{
    public interface ICurrencyService
    {
        Task<IEnumerable<CurrencyDto>> GetAllCurrenciesAsync();
        Task<CurrencyDto?> GetCurrencyByIdAsync(int id);
        Task<CurrencyDto> CreateCurrencyAsync(CreateCurrencyDto dto);
        Task<CurrencyDto?> UpdateCurrencyAsync(int id, UpdateCurrencyDto dto);
        Task<bool> DeleteCurrencyAsync(int id);
        Task<bool> SetBaseCurrencyAsync(int id);
        Task SeedDefaultCurrenciesAsync();
    }
}
