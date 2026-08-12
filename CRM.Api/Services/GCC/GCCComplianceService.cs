using System;
using System.Collections.Generic;

namespace CRM.Api.Services.GCC
{
    public interface IGCCComplianceService
    {
        List<GCCCountryVatDto> GetGCCVatRates();
        GCCVatCalculationResultDto CalculateVat(decimal netAmount, string countryCode);
        GCCTrnValidationResultDto ValidateTrn(string trn, string countryCode);
    }

    public class GCCCountryVatDto
    {
        public string CountryCode { get; set; } = string.Empty; // KSA, UAE, BHR, OMN, QAT, KWT
        public string CountryNameEn { get; set; } = string.Empty;
        public string CountryNameAr { get; set; } = string.Empty;
        public decimal VatRatePercent { get; set; }
        public string CurrencyCode { get; set; } = string.Empty;
        public string CurrencySymbolEn { get; set; } = string.Empty;
        public string CurrencySymbolAr { get; set; } = string.Empty;
        public string TaxAuthorityEn { get; set; } = string.Empty;
        public string TaxAuthorityAr { get; set; } = string.Empty;
        public string TrnFormatDescription { get; set; } = string.Empty;
    }

    public class GCCVatCalculationResultDto
    {
        public decimal NetAmount { get; set; }
        public decimal VatRatePercent { get; set; }
        public decimal VatAmount { get; set; }
        public decimal GrossAmount { get; set; }
        public string CountryCode { get; set; } = string.Empty;
        public string CurrencySymbolAr { get; set; } = string.Empty;
        public string CurrencySymbolEn { get; set; } = string.Empty;
    }

    public class GCCTrnValidationResultDto
    {
        public bool IsValid { get; set; }
        public string MessageEn { get; set; } = string.Empty;
        public string MessageAr { get; set; } = string.Empty;
        public string FormattedTrn { get; set; } = string.Empty;
    }

    public class GCCComplianceService : IGCCComplianceService
    {
        private static readonly List<GCCCountryVatDto> GCCCountries = new()
        {
            new GCCCountryVatDto
            {
                CountryCode = "KSA",
                CountryNameEn = "Saudi Arabia",
                CountryNameAr = "المملكة العربية السعودية",
                VatRatePercent = 15.0m,
                CurrencyCode = "SAR",
                CurrencySymbolEn = "SAR",
                CurrencySymbolAr = "ر.س",
                TaxAuthorityEn = "ZATCA (Zakat, Tax and Customs Authority)",
                TaxAuthorityAr = "هيئـة الزكاة والضريبة والجمارك",
                TrnFormatDescription = "15-digit number starting and ending with 3"
            },
            new GCCCountryVatDto
            {
                CountryCode = "UAE",
                CountryNameEn = "United Arab Emirates",
                CountryNameAr = "الإمارات العربية المتحدة",
                VatRatePercent = 5.0m,
                CurrencyCode = "AED",
                CurrencySymbolEn = "AED",
                CurrencySymbolAr = "د.إ",
                TaxAuthorityEn = "FTA (Federal Tax Authority)",
                TaxAuthorityAr = "الهيئة الاتحادية للضرائب",
                TrnFormatDescription = "15-digit Tax Registration Number"
            },
            new GCCCountryVatDto
            {
                CountryCode = "BHR",
                CountryNameEn = "Bahrain",
                CountryNameAr = "مملكة البحرين",
                VatRatePercent = 10.0m,
                CurrencyCode = "BHD",
                CurrencySymbolEn = "BHD",
                CurrencySymbolAr = "د.ب.",
                TaxAuthorityEn = "NBR (National Bureau for Revenue)",
                TaxAuthorityAr = "الجهاز الوطني للإيرادات",
                TrnFormatDescription = "15-digit Tax Registration Number"
            },
            new GCCCountryVatDto
            {
                CountryCode = "OMN",
                CountryNameEn = "Oman",
                CountryNameAr = "سلطنة عمان",
                VatRatePercent = 5.0m,
                CurrencyCode = "OMR",
                CurrencySymbolEn = "OMR",
                CurrencySymbolAr = "ر.ع.",
                TaxAuthorityEn = "OTA (Oman Tax Authority)",
                TaxAuthorityAr = "جهاز الضرائب العُماني",
                TrnFormatDescription = "12-digit Tax Identification Number"
            },
            new GCCCountryVatDto
            {
                CountryCode = "QAT",
                CountryNameEn = "Qatar",
                CountryNameAr = "دولة قطر",
                VatRatePercent = 0.0m,
                CurrencyCode = "QAR",
                CurrencySymbolEn = "QAR",
                CurrencySymbolAr = "ر.ق",
                TaxAuthorityEn = "GTA (General Tax Authority)",
                TaxAuthorityAr = "الهيئة العامة للضرائب",
                TrnFormatDescription = "Tax Identification Number (TIN)"
            },
            new GCCCountryVatDto
            {
                CountryCode = "KWT",
                CountryNameEn = "Kuwait",
                CountryNameAr = "دولة الكويت",
                VatRatePercent = 0.0m,
                CurrencyCode = "KWD",
                CurrencySymbolEn = "KWD",
                CurrencySymbolAr = "د.ك",
                TaxAuthorityEn = "Ministry of Finance - Tax Dept",
                TaxAuthorityAr = "وزارة المالية - إدارات الضرائب",
                TrnFormatDescription = "Commercial Tax Number"
            }
        };

        public List<GCCCountryVatDto> GetGCCVatRates() => GCCCountries;

        public GCCVatCalculationResultDto CalculateVat(decimal netAmount, string countryCode)
        {
            var country = GCCCountries.Find(c => string.Equals(c.CountryCode, countryCode, StringComparison.OrdinalIgnoreCase)) 
                          ?? GCCCountries[0];

            decimal vatAmt = Math.Round(netAmount * (country.VatRatePercent / 100m), 2);
            decimal grossAmt = netAmount + vatAmt;

            return new GCCVatCalculationResultDto
            {
                NetAmount = netAmount,
                VatRatePercent = country.VatRatePercent,
                VatAmount = vatAmt,
                GrossAmount = grossAmt,
                CountryCode = country.CountryCode,
                CurrencySymbolEn = country.CurrencySymbolEn,
                CurrencySymbolAr = country.CurrencySymbolAr
            };
        }

        public GCCTrnValidationResultDto ValidateTrn(string trn, string countryCode)
        {
            if (string.IsNullOrWhiteSpace(trn))
            {
                return new GCCTrnValidationResultDto
                {
                    IsValid = false,
                    MessageEn = "TRN cannot be empty.",
                    MessageAr = "لا يمكن أن يكون الرقم الضريبي فارغًا.",
                    FormattedTrn = trn ?? ""
                };
            }

            var cleanTrn = trn.Replace(" ", "").Replace("-", "");

            if (countryCode.ToUpper() == "KSA")
            {
                // KSA TRN must be 15 digits, starting with 3 and ending with 3
                if (cleanTrn.Length == 15 && cleanTrn.StartsWith("3") && cleanTrn.EndsWith("3"))
                {
                    return new GCCTrnValidationResultDto
                    {
                        IsValid = true,
                        MessageEn = "Valid Saudi Arabia ZATCA TRN Number.",
                        MessageAr = "الرقم الضريبي معتمد ومطابق لشروط هيئة الزكاة والضريبة والجمارك.",
                        FormattedTrn = $"{cleanTrn.Substring(0,3)} {cleanTrn.Substring(3,6)} {cleanTrn.Substring(9,5)} {cleanTrn.Substring(14,1)}"
                    };
                }
                return new GCCTrnValidationResultDto
                {
                    IsValid = false,
                    MessageEn = "Invalid KSA TRN. Must be 15 digits starting and ending with 3.",
                    MessageAr = "الرقم الضريبي غير صحيح. يجب أن يتكون من 15 رقمًا ويبدأ وينتهي بالرقم 3.",
                    FormattedTrn = cleanTrn
                };
            }

            if (cleanTrn.Length >= 10 && cleanTrn.Length <= 15)
            {
                return new GCCTrnValidationResultDto
                {
                    IsValid = true,
                    MessageEn = "Valid GCC Tax Registration Number.",
                    MessageAr = "الرقم الضريبي معتمد ومطابق للشروط.",
                    FormattedTrn = cleanTrn
                };
            }

            return new GCCTrnValidationResultDto
            {
                IsValid = false,
                MessageEn = "Invalid TRN length. Expected 10-15 numeric digits.",
                MessageAr = "طول الرقم الضريبي غير صحيح. المتوقع من 10 إلى 15 رقمًا.",
                FormattedTrn = cleanTrn
            };
        }
    }
}
