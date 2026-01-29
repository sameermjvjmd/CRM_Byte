import type { UserDto } from './auth';

export interface AuditLog {
    id: number;
    userId: number;
    action: string;
    entityName: string;
    entityId: string;
    changes: string | null;
    timestamp: string;
    ipAddress: string | null;
    user?: UserDto;
}
