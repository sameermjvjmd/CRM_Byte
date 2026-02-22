import api from './api';

export interface O365ConnectionStatus {
    isConnected: boolean;
    email?: string;
}

const integrationsApi = {
    // Admin Settings
    getSettings: () => api.get('/Integrations/o365/settings'),
    saveSettings: (data: any) => api.post('/Integrations/o365/settings', data),

    // User Connection
    getAuthUrl: async () => {
        const response = await api.get('/auth/o365/connect');
        return response.data.url;
    },
    connect: (code: string) => api.post('/auth/o365/callback', { code }),
    disconnect: () => api.delete('/auth/o365/disconnect'),
    getStatus: async (): Promise<O365ConnectionStatus> => {
        // We need an endpoint to check status. 
        // For now, let's assume we can hit a new endpoint.
        // I'll create this endpoint in the O365Controller later or reuse getUserProfile extended info.
        // Let's create `GET /api/auth/o365/status` in the controller soon.
        const response = await api.get('/auth/o365/status');
        return response.data;
    },
    sendTestEmail: () => api.post('/auth/o365/test-email'),
};

export default integrationsApi;
