export interface AuditLog {
    id: number;
    userId?: number;
    userName?: string;
    action: string;
    entityName: string;
    entityId?: string;
    changes?: string; // JSON string
    timestamp: string;
    ipAddress?: string;
}

export interface AuditLogResponse {
    items: AuditLog[];
    totalCount: number;
    page: number;
    pageSize: number;
}
