import api from './api';

export interface O365ConnectionStatus {
    isConnected: boolean;
    email?: string;
}

export interface GmailConnectionStatus {
    isConnected: boolean;
    email?: string;
}

const integrationsApi = {
    // Admin Settings
    getSettings: () => api.get('/Integrations/o365/settings'),
    saveSettings: (data: any) => api.post('/Integrations/o365/settings', data),

    // User Connection — Office 365
    getAuthUrl: async () => {
        const response = await api.get('/auth/o365/connect');
        return response.data.url;
    },
    connect: (code: string) => api.post('/auth/o365/callback', { code }),
    disconnect: () => api.delete('/auth/o365/disconnect'),
    getStatus: async (): Promise<O365ConnectionStatus> => {
        const response = await api.get('/auth/o365/status');
        return response.data;
    },
    sendTestEmail: () => api.post('/auth/o365/test-email'),
};

// Gmail integration API
export const gmailApi = {
    getStatus: async (): Promise<GmailConnectionStatus> => {
        const response = await api.get('/auth/gmail/status');
        return response.data;
    },
    getAuthUrl: async (): Promise<string> => {
        const redirectUri = encodeURIComponent(`${window.location.origin}/auth/gmail/callback`);
        const response = await api.get(`/auth/gmail/connect?redirectUri=${redirectUri}`);
        return response.data.url;
    },
    connect: (code: string) => {
        const redirectUri = `${window.location.origin}/auth/gmail/callback`;
        return api.post('/auth/gmail/callback', { code, redirectUri });
    },
    disconnect: () => api.delete('/auth/gmail/disconnect'),
    sendTestEmail: () => api.post('/auth/gmail/test-email'),
};

export default integrationsApi;
