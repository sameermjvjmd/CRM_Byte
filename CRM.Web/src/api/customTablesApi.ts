import api from './api';

export interface CustomTableField {
    id: number;
    customEntityId: number;
    name: string;
    displayName: string;
    dataType: 'Text' | 'Number' | 'Date' | 'Select' | 'MultiSelect' | 'Checkbox' | 'URL' | 'Email' | 'Currency';
    isRequired: boolean;
    defaultValue?: string;
    options?: string; // JSON or comma-separated
    displayOrder: number;
}

export interface CustomEntity {
    id: number;
    name: string;
    displayName: string;
    description?: string;
    fields: CustomTableField[];
    records?: CustomTableRecord[];
    createdAt: string;
    createdBy: number;
}

export interface CustomTableRecord {
    id: number;
    customEntityId: number;
    dataJson: string; // JSON string of values
    createdAt: string;
    createdBy: number;
    updatedAt?: string;
    updatedBy?: number;
}

export const customTablesApi = {
    // Entities (Tables)
    getAll: async () => {
        const response = await api.get<CustomEntity[]>('/custom-entities');
        return response.data;
    },

    getById: async (id: number) => {
        const response = await api.get<CustomEntity>(`/custom-entities/${id}`);
        return response.data;
    },

    create: async (data: Partial<CustomEntity>) => {
        const payload = {
            ...data,
            fields: data.fields || [],
            records: data.records || []
        };
        const response = await api.post<CustomEntity>('/custom-entities', payload);
        return response.data;
    },

    update: async (id: number, data: Partial<CustomEntity>) => {
        await api.put(`/custom-entities/${id}`, data);
    },

    delete: async (id: number) => {
        await api.delete(`/custom-entities/${id}`);
    },

    // Fields
    addField: async (entityId: number, data: Partial<CustomTableField>) => {
        const response = await api.post<CustomTableField>(`/custom-entities/${entityId}/fields`, data);
        return response.data;
    },

    updateField: async (entityId: number, fieldId: number, data: Partial<CustomTableField>) => {
        await api.put(`/custom-entities/${entityId}/fields/${fieldId}`, data);
    },

    deleteField: async (entityId: number, fieldId: number) => {
        await api.delete(`/custom-entities/${entityId}/fields/${fieldId}`);
    },

    // Records
    getRecords: async (entityId: number) => {
        const response = await api.get<CustomTableRecord[]>(`/custom-entities/${entityId}/records`);
        return response.data;
    },

    getRecordById: async (entityId: number, recordId: number) => {
        const response = await api.get<CustomTableRecord>(`/custom-entities/${entityId}/records/${recordId}`);
        return response.data;
    },

    createRecord: async (entityId: number, dataJson: string) => {
        const response = await api.post<CustomTableRecord>(`/custom-entities/${entityId}/records`, {
            customEntityId: entityId,
            dataJson
        });
        return response.data;
    },

    updateRecord: async (entityId: number, recordId: number, dataJson: string) => {
        await api.put(`/custom-entities/${entityId}/records/${recordId}`, {
            id: recordId,
            customEntityId: entityId,
            dataJson
        });
    },

    deleteRecord: async (entityId: number, recordId: number) => {
        await api.delete(`/custom-entities/${entityId}/records/${recordId}`);
    }
};
