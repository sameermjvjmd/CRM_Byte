import api from './api';
import type { QuoteTemplate } from '../types/QuoteTemplate';

export const quoteTemplateApi = {
    getAll: async () => {
        const response = await api.get<QuoteTemplate[]>('/quote-templates');
        return response.data;
    },

    get: async (id: number) => {
        const response = await api.get<QuoteTemplate>(`/quote-templates/${id}`);
        return response.data;
    },

    getDefault: async () => {
        const response = await api.get<QuoteTemplate>('/quote-templates/default');
        return response.data;
    },

    create: async (data: Omit<QuoteTemplate, 'id'>) => {
        const response = await api.post<QuoteTemplate>('/quote-templates', data);
        return response.data;
    },

    update: async (id: number, data: QuoteTemplate) => {
        await api.put(`/quote-templates/${id}`, data);
    },

    delete: async (id: number) => {
        await api.delete(`/quote-templates/${id}`);
    }
};

export default quoteTemplateApi;
