import api from './api';

export interface GCCCountryVat {
    countryCode: string;
    countryNameEn: string;
    countryNameAr: string;
    vatRatePercent: number;
    currencyCode: string;
    currencySymbolEn: string;
    currencySymbolAr: string;
    taxAuthorityEn: string;
    taxAuthorityAr: string;
    trnFormatDescription: string;
}

export interface GCCVatCalculationResult {
    netAmount: number;
    vatRatePercent: number;
    vatAmount: number;
    grossAmount: number;
    countryCode: string;
    currencySymbolEn: string;
    currencySymbolAr: string;
}

export interface GCCTrnValidationResult {
    isValid: boolean;
    messageEn: string;
    messageAr: string;
    formattedTrn: string;
}

export const gccComplianceApi = {
    getVatRates: async (): Promise<GCCCountryVat[]> => {
        const res = await api.get('/gcccompliance/vat-rates');
        return res.data;
    },
    calculateVat: async (netAmount: number, countryCode: string): Promise<GCCVatCalculationResult> => {
        const res = await api.post('/gcccompliance/calculate-vat', { netAmount, countryCode });
        return res.data;
    },
    validateTrn: async (trn: string, countryCode: string): Promise<GCCTrnValidationResult> => {
        const res = await api.post('/gcccompliance/validate-trn', { trn, countryCode });
        return res.data;
    }
};

export default gccComplianceApi;
