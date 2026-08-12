import api from './api';
import type { Currency } from '../types/currency';

interface CreateCurrencyDto {
    code: string;
    symbol: string;
    fullName: string;
    decimalPlaces: number;
    exchangeRate: number;
    subunitType: string;
    isBaseCurrency: boolean;
    isActive: boolean;
}

const getCurrencies = async (): Promise<Currency[]> => {
    const response = await api.get('/Currencies');
    return response.data;
};

const createCurrency = async (data: CreateCurrencyDto): Promise<Currency> => {
    const response = await api.post('/Currencies', data);
    return response.data;
};

const updateCurrency = async (id: number, data: CreateCurrencyDto): Promise<Currency> => {
    const response = await api.put(`/Currencies/${id}`, data);
    return response.data;
};

const setBaseCurrency = async (id: number): Promise<void> => {
    await api.put(`/Currencies/${id}/set-base`);
};

const deleteCurrency = async (id: number): Promise<void> => {
    await api.delete(`/Currencies/${id}`);
};

const seedCurrencies = async (): Promise<void> => {
    await api.post('/Currencies/seed');
};

export const currencyApi = {
    getCurrencies,
    createCurrency,
    updateCurrency,
    setBaseCurrency,
    deleteCurrency,
    seedCurrencies
};
