import api from './api';

export interface WordTemplate {
    id: number;
    name: string;
    description: string;
    mergeFields: string[];
    isActive: boolean;
    createdAt: string;
    updatedAt?: string;
    createdBy: number;
    hasFile: boolean;
}

export interface CreateWordTemplateDto {
    name: string;
    description: string;
    mergeFields: string[];
}

export interface UpdateWordTemplateDto extends CreateWordTemplateDto {
    isActive: boolean;
}

export const wordTemplateApi = {
    getTemplates: async (): Promise<WordTemplate[]> => {
        const response = await api.get('/WordTemplates');
        return response.data;
    },

    getTemplate: async (id: number): Promise<WordTemplate> => {
        const response = await api.get(`/WordTemplates/${id}`);
        return response.data;
    },

    createTemplate: async (data: CreateWordTemplateDto): Promise<WordTemplate> => {
        const response = await api.post('/WordTemplates', data);
        return response.data;
    },

    updateTemplate: async (id: number, data: UpdateWordTemplateDto): Promise<void> => {
        await api.put(`/WordTemplates/${id}`, data);
    },

    deleteTemplate: async (id: number): Promise<void> => {
        await api.delete(`/WordTemplates/${id}`);
    },

    uploadFile: async (id: number, file: File): Promise<void> => {
        const formData = new FormData();
        formData.append('file', file);
        await api.post(`/WordTemplates/${id}/upload`, formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
    },

    downloadFile: async (id: number, name: string): Promise<void> => {
        const response = await api.get(`/WordTemplates/${id}/download`, {
            responseType: 'blob',
        });
        const url = window.URL.createObjectURL(new Blob([response.data]));
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', `${name}.docx`);
        document.body.appendChild(link);
        link.click();
        link.remove();
    },
};
