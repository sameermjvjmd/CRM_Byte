import api from './api';

export interface AuditLog {
    id: number;
    userId?: number;
    userName?: string;
    action: string;
    entityName: string;
    entityId?: string;
    changes?: string;
    timestamp: string;
    ipAddress?: string;
}

export const adminApi = {
    getAuditLogs: async (page = 1, pageSize = 50) => {
        const response = await api.get<AuditLog[]>(`/audit?page=${page}&pageSize=${pageSize}`);
        return response.data;
    },

    getAuditLogsByEntity: async (entityName: string, entityId: string) => {
        const response = await api.get<AuditLog[]>(`/audit/entity/${entityName}/${entityId}`);
        return response.data;
    }
};
