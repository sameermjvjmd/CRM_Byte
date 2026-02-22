import api from '../api/api';

export interface ComposeEmailRequest {
    contactId?: number;
    to: string;
    cc?: string;
    bcc?: string;
    subject: string;
    body: string;
    emailTemplateId?: number;
    wordTemplateId?: number;
}

export interface SentEmail {
    id: number;
    to: string;
    cc?: string;
    bcc?: string;
    subject: string;
    body: string;
    sentAt: string;
    status: string;
    contactId?: number;
    templateId?: number;
}

export interface EmailTemplate {
    id: number;
    name: string;
    subject: string;
    body: string;
    category?: string;
}

export interface WordTemplate {
    id: number;
    name: string;
    description: string;
    mergeFields: string[];
    createdAt: string;
}

class EmailService {
    async composeEmail(request: ComposeEmailRequest): Promise<SentEmail> {
        const response = await api.post('/email/compose', request);
        return response.data;
    }

    async sendEmail(emailId: number): Promise<void> {
        await api.post(`/email/send/${emailId}`);
    }

    async composeAndSend(request: ComposeEmailRequest): Promise<void> {
        await api.post('/email/compose-and-send', request);
    }

    async getEmailTemplates(): Promise<EmailTemplate[]> {
        const response = await api.get('/EmailTemplates');
        return response.data;
    }

    async getWordTemplates(): Promise<WordTemplate[]> {
        const response = await api.get('/WordTemplates');
        return response.data;
    }

    async uploadWordTemplate(file: File, name: string, description: string): Promise<WordTemplate> {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('name', name);
        formData.append('description', description);

        const response = await api.post('/WordTemplates/upload', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data;
    }

    async getWordTemplateMergeFields(templateId: number): Promise<string[]> {
        const response = await api.get(`/WordTemplates/${templateId}/merge-fields`);
        return response.data;
    }
}

export default new EmailService();
