import { AuditLog, IAuditLogDocument } from '../models/AuditLog.js';

export class AuditRepository {
  async log(entry: {
    userId?: any;
    userEmail?: string;
    role?: string;
    action: string;
    entityType?: string;
    entityId?: string;
    ipAddress?: string;
    userAgent?: string;
    details?: Record<string, any>;
    status?: 'SUCCESS' | 'FAILURE' | 'WARNING';
  }): Promise<IAuditLogDocument> {
    try {
      const logEntry = new AuditLog({
        ...entry,
        entityType: entry.entityType || 'AUTH',
        status: entry.status || 'SUCCESS',
      });
      return await logEntry.save();
    } catch (err: any) {
      console.error('[AuditRepository] Error recording audit log:', err.message);
      return null as any;
    }
  }

  async getRecentLogs(limit = 50, filter: Record<string, any> = {}): Promise<IAuditLogDocument[]> {
    return AuditLog.find(filter).sort({ createdAt: -1 }).limit(limit);
  }
}

export const auditRepository = new AuditRepository();
