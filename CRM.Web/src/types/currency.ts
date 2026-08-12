export interface Currency {
    id: number;
    tenantId: number;
    code: string;
    symbol: string;
    fullName: string;
    decimalPlaces: number;
    exchangeRate: number;
    subunitType: string;
    isBaseCurrency: boolean;
    isActive: boolean;
}
