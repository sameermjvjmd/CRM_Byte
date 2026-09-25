import api from './api';
import type { Subscription } from '../types/subscription';

export const subscriptionApi = {
    getAll: async (): Promise<Subscription[]> => {
        const response = await api.get('/subscriptions');
        return response.data;
    },
    getById: async (id: number): Promise<Subscription> => {
        const response = await api.get(`/subscriptions/${id}`);
        return response.data;
    },
    create: async (subscription: Partial<Subscription>): Promise<Subscription> => {
        const response = await api.post('/subscriptions', subscription);
        return response.data;
    },
    update: async (id: number, subscription: Partial<Subscription>): Promise<void> => {
        await api.put(`/subscriptions/${id}`, subscription);
    },
    delete: async (id: number): Promise<void> => {
        await api.delete(`/subscriptions/${id}`);
    },
    processDue: async (): Promise<void> => {
        await api.post('/subscriptions/process-due');
    }
};
