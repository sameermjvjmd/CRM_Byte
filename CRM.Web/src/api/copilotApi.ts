import api from './api';

export interface CopilotRequest {
    prompt: string;
    contextData: string;
}

export interface CopilotResponse {
    response: string;
}

export const copilotApi = {
    chat: async (request: CopilotRequest): Promise<CopilotResponse> => {
        const response = await api.post<CopilotResponse>('/copilot/chat', request);
        return response.data;
    },
};
