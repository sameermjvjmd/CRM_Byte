import api from './api';

const API_BASE_URL = '/webhooks';

export interface Webhook {
    id: number;
    name: string;
    url: string;
    events: string;
    secret: string;
    isActive: boolean;
    description?: string;
    triggerCount: number;
    lastTriggeredAt?: string | null;
    lastError?: string | null;
    failureCount: number;
    customHeaders?: string | null;
    createdAt: string;
    updatedAt?: string | null;
}

export interface WebhookLog {
    id: number;
    webhookId: number;
    eventType: string;
    payload: string;
    statusCode: number;
    response?: string | null;
    success: boolean;
    errorMessage?: string | null;
    attemptNumber: number;
    createdAt: string;
}

export const webhookApi = {
    // Get all active webhooks
    getWebhooks: async (): Promise<Webhook[]> => {
        const response = await api.get(`${API_BASE_URL}`);
        return response.data;
    },

    // Get single webhook
    getWebhook: async (id: number): Promise<Webhook> => {
        const response = await api.get(`${API_BASE_URL}/${id}`);
        return response.data;
    },

    // Create new webhook
    createWebhook: async (webhook: Partial<Webhook>): Promise<Webhook> => {
        const response = await api.post(`${API_BASE_URL}`, webhook);
        return response.data;
    },

    // Update existing webhook
    updateWebhook: async (id: number, webhook: Partial<Webhook>): Promise<Webhook> => {
        const response = await api.put(`${API_BASE_URL}/${id}`, webhook);
        return response.data;
    },

    // Delete webhook
    deleteWebhook: async (id: number): Promise<void> => {
        await api.delete(`${API_BASE_URL}/${id}`);
    },

    // Get delivery logs for a specific webhook
    getWebhookLogs: async (id: number, limit: number = 50): Promise<WebhookLog[]> => {
        const response = await api.get(`${API_BASE_URL}/${id}/logs?limit=${limit}`);
        return response.data;
    },

    // Fire a test payload to the webhook
    testWebhook: async (id: number): Promise<{ message: string }> => {
        const response = await api.post(`${API_BASE_URL}/${id}/test`, {});
        return response.data;
    },

    // Get list of available event types to subscribe to
    getAvailableEvents: async (): Promise<string[]> => {
        const response = await api.get(`${API_BASE_URL}/events`);
        return response.data;
    }
};
