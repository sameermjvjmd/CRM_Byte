using CRM.Api.Services.GCC;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace CRM.Api.Controllers
{
    [Authorize]
    [ApiController]
    [Route("api/[controller]")]
    public class GCCComplianceController : ControllerBase
    {
        private readonly IGCCComplianceService _gccService;

        public GCCComplianceController(IGCCComplianceService gccService)
        {
            _gccService = gccService;
        }

        [HttpGet("vat-rates")]
        public IActionResult GetVatRates()
        {
            var rates = _gccService.GetGCCVatRates();
            return Ok(rates);
        }

        public class CalculateVatRequest
        {
            public decimal NetAmount { get; set; }
            public string CountryCode { get; set; } = "KSA";
        }

        [HttpPost("calculate-vat")]
        public IActionResult CalculateVat([FromBody] CalculateVatRequest req)
        {
            var res = _gccService.CalculateVat(req.NetAmount, req.CountryCode);
            return Ok(res);
        }

        public class ValidateTrnRequest
        {
            public string Trn { get; set; } = string.Empty;
            public string CountryCode { get; set; } = "KSA";
        }

        [HttpPost("validate-trn")]
        public IActionResult ValidateTrn([FromBody] ValidateTrnRequest req)
        {
            var res = _gccService.ValidateTrn(req.Trn, req.CountryCode);
            return Ok(res);
        }
    }
}
