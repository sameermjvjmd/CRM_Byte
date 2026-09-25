import api from './api';
import type { ImportPreviewResponse, ImportMappingRequest, ImportResult } from '../types/import';

export const importApi = {
    /**
     * Upload a file for preview.
     * Returns headers and sample rows.
     */
    uploadAndPreview: async (file: File): Promise<ImportPreviewResponse> => {
        const formData = new FormData();
        formData.append('file', file);

        const response = await api.post<ImportPreviewResponse>('/import/preview', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data;
    },

    /**
     * Execute the import with the specified mapping.
     */
    executeImport: async (request: ImportMappingRequest): Promise<ImportResult> => {
        const response = await api.post<ImportResult>('/import/execute', request);
        return response.data;
    }
};


export const CONTACT_IMPORT_FIELDS = [
    { label: 'First Name', value: 'FirstName', required: true },
    { label: 'Last Name', value: 'LastName', required: true },
    { label: 'Email', value: 'Email', required: true },
    { label: 'Phone', value: 'Phone', required: false },
    { label: 'Mobile', value: 'MobilePhone', required: false },
    { label: 'Company Name', value: 'Company', required: false },
    { label: 'Job Title', value: 'JobTitle', required: false },
    { label: 'Address', value: 'Address1', required: false },
    { label: 'City', value: 'City', required: false },
    { label: 'State', value: 'State', required: false },
    { label: 'Country', value: 'Country', required: false },
    { label: 'Zip', value: 'Zip', required: false },
    { label: 'Website', value: 'Website', required: false },
    { label: 'Notes', value: 'Notes', required: false },
];

export const COMPANY_IMPORT_FIELDS = [
    { label: 'Company Name', value: 'Name', required: true },
    { label: 'Email', value: 'Email', required: false },
    { label: 'Phone', value: 'Phone', required: false },
    { label: 'Website', value: 'Website', required: false },
    { label: 'Address', value: 'Address1', required: false },
    { label: 'City', value: 'City', required: false },
    { label: 'State', value: 'State', required: false },
    { label: 'Country', value: 'Country', required: false },
    { label: 'Zip', value: 'Zip', required: false },
    { label: 'Industry', value: 'Industry', required: false },
    { label: 'Employees', value: 'NumberOfEmployees', required: false },
    { label: 'Annual Revenue', value: 'AnnualRevenue', required: false },
];

export default importApi;
