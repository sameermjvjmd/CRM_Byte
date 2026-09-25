import type { Currency } from '../types/currency';

export const getPreferredCurrency = (): string => {
    try {
        const stored = localStorage.getItem('nexus_base_currency');
        if (stored) {
            const currency: Currency = JSON.parse(stored);
            return currency.code;
        }
    } catch (e) { }
    return 'USD';
};

const getCurrencyConfig = (currencyCode: string): Currency | null => {
    try {
        const stored = localStorage.getItem('nexus_base_currency');
        if (stored) {
            const currency: Currency = JSON.parse(stored);
            if (currency.code === currencyCode) {
                return currency;
            }
        }
        
        // We could also store ALL currencies in localStorage and find the right one
        const storedAll = localStorage.getItem('nexus_all_currencies');
        if (storedAll) {
            const allCurrencies: Currency[] = JSON.parse(storedAll);
            const found = allCurrencies.find(c => c.code === currencyCode);
            if (found) return found;
        }
    } catch (e) { }
    return null;
};

const getFractionDigits = (currencyCode: string): number => {
    const config = getCurrencyConfig(currencyCode);
    if (config) return config.decimalPlaces;
    
    // Fallback logic
    const threeDecimalCurrencies = ['KWD', 'BHD', 'OMR'];
    return threeDecimalCurrencies.includes(currencyCode.toUpperCase()) ? 3 : 2;
};

export const formatCurrency = (value: number | undefined | null, currencyCode?: string): string => {
    const code = currencyCode || getPreferredCurrency();
    const fractionDigits = getFractionDigits(code);
    
    if (value === undefined || value === null) {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: code,
            minimumFractionDigits: fractionDigits,
            maximumFractionDigits: fractionDigits,
        }).format(0);
    }

    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: code,
        minimumFractionDigits: fractionDigits,
        maximumFractionDigits: fractionDigits,
    }).format(value);
};

export const getCurrencySymbol = (currencyCode?: string): string => {
    const code = currencyCode || getPreferredCurrency();
    const config = getCurrencyConfig(code);
    if (config && config.symbol) return config.symbol;
    
    // Fallback if not loaded
    const symbols: Record<string, string> = {
        'USD': '$',
        'INR': '₹',
        'EUR': '€',
        'GBP': '£',
        'AED': 'د.إ',
        'KWD': 'د.ك'
    };
    return symbols[code] || '$';
};

export const formatDate = (date: string | Date | undefined | null): string => {
    if (!date) return '';
    return new Date(date).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
};

export const formatDateTime = (date: string | Date | undefined | null): string => {
    if (!date) return '';
    return new Date(date).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: 'numeric',
        minute: 'numeric'
    });
};

export const formatNumber = (value: number | undefined | null): string => {
    if (value === undefined || value === null) return '0';
    return new Intl.NumberFormat('en-US').format(value);
};
