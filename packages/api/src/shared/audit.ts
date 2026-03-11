import { FastifyInstance } from 'fastify';
import { getDb } from '../db/client.js';
import { auditLogs } from '../db/schema/audit.js';
import { JwtPayload } from './rbac.js';

export function registerAuditHook(app: FastifyInstance) {
  app.addHook('onResponse', async (request, reply) => {
    const method = request.method;
    if (!['POST', 'PUT', 'PATCH', 'DELETE'].includes(method)) return;
    if (!request.url.startsWith('/api/') || request.url.startsWith('/api/auth/')) return;

    // Only log successful mutations
    if (reply.statusCode >= 400) return;

    const user = request.user as JwtPayload | undefined;
    if (!user) return;

    const urlParts = request.url.split('/').filter(Boolean);
    // Determine entity type from URL path
    const entityType = urlParts[1] ?? 'unknown'; // e.g., 'users', 'apps', 'rules'
    const entityId = urlParts[2] ?? null; // e.g., UUID param

    try {
      const db = getDb();
      await db.insert(auditLogs).values({
        actorId: user.userId,
        action: `${method} ${request.routeOptions?.url ?? request.url}`,
        entityType,
        entityId: entityId ?? undefined,
        changes: request.body as Record<string, unknown> ?? undefined,
        ipAddress: request.ip,
      });
    } catch (err) {
      request.log.error({ err }, 'Failed to write audit log');
    }
  });
}
