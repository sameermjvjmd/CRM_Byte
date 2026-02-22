import api from './api';
import type { AuditLog } from '../types/audit';

export const auditLogsApi = {
    /**
     * Get all audit logs with pagination
     */
    getLogs: async (page: number = 1, pageSize: number = 50): Promise<AuditLog[]> => {
        const response = await api.get<AuditLog[]>('/audit-logs', {
            params: { page, pageSize }
        });
        return response.data;
    },

    /**
     * Get audit logs for a specific entity
     */
    getEntityLogs: async (entityName: string, entityId: string): Promise<AuditLog[]> => {
        const response = await api.get<AuditLog[]>(`/audit-logs/entity/${entityName}/${entityId}`);
        return response.data;
    }
};

export default auditLogsApi;
