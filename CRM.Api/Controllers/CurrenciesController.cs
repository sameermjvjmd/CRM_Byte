using System.Collections.Generic;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using CRM.Api.DTOs;
using CRM.Api.Services;

namespace CRM.Api.Controllers
{
    [Authorize]
    [ApiController]
    [Route("api/[controller]")]
    public class CurrenciesController : ControllerBase
    {
        private readonly ICurrencyService _currencyService;

        public CurrenciesController(ICurrencyService currencyService)
        {
            _currencyService = currencyService;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<CurrencyDto>>> GetAllCurrencies()
        {
            var currencies = await _currencyService.GetAllCurrenciesAsync();
            return Ok(currencies);
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<CurrencyDto>> GetCurrency(int id)
        {
            var currency = await _currencyService.GetCurrencyByIdAsync(id);
            if (currency == null) return NotFound();
            return Ok(currency);
        }

        [HttpPost]
        public async Task<ActionResult<CurrencyDto>> CreateCurrency(CreateCurrencyDto dto)
        {
            var currency = await _currencyService.CreateCurrencyAsync(dto);
            return CreatedAtAction(nameof(GetCurrency), new { id = currency.Id }, currency);
        }

        [HttpPut("{id}")]
        public async Task<ActionResult<CurrencyDto>> UpdateCurrency(int id, UpdateCurrencyDto dto)
        {
            var currency = await _currencyService.UpdateCurrencyAsync(id, dto);
            if (currency == null) return NotFound();
            return Ok(currency);
        }

        [HttpDelete("{id}")]
        public async Task<ActionResult> DeleteCurrency(int id)
        {
            var result = await _currencyService.DeleteCurrencyAsync(id);
            if (!result) return BadRequest(new { message = "Cannot delete base currency or currency not found." });
            return NoContent();
        }

        [HttpPut("{id}/set-base")]
        public async Task<IActionResult> SetBaseCurrency(int id)
        {
            var success = await _currencyService.SetBaseCurrencyAsync(id);
            if (!success) return NotFound();
            return NoContent();
        }

        [HttpPost("seed")]
        public async Task<IActionResult> SeedCurrencies()
        {
            await _currencyService.SeedDefaultCurrenciesAsync();
            return Ok(new { message = "Currencies seeded successfully." });
        }
    }
}
