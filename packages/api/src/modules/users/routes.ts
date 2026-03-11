import { FastifyInstance } from 'fastify';
import { requireAny, requireItAdmin, requireAudit, requireHrAdmin } from '../../shared/rbac.js';
import type { JwtPayload } from '../../shared/rbac.js';
import {
  listUsers,
  searchUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
  getUserHistory,
} from './service.js';

export async function userRoutes(app: FastifyInstance) {
  // GET /api/users
  app.get('/users', { preHandler: [requireAny()] }, async (request, reply) => {
    const result = await listUsers(request.query as Record<string, unknown>);
    return result;
  });

  // GET /api/users/search
  app.get('/users/search', { preHandler: [requireAny()] }, async (request, reply) => {
    const { q, ...rest } = request.query as { q?: string; [key: string]: unknown };
    if (!q) return reply.status(400).send({ error: 'q parameter is required' });
    return searchUsers(q, rest);
  });

  // GET /api/users/:user_id
  app.get('/users/:user_id', { preHandler: [requireAny()] }, async (request, reply) => {
    const { user_id } = request.params as { user_id: string };
    const user = await getUserById(user_id);
    if (!user) return reply.status(404).send({ error: 'User not found' });
    return user;
  });

  // POST /api/users
  app.post('/users', { preHandler: [requireItAdmin()] }, async (request, reply) => {
    const actor = request.user as JwtPayload;
    try {
      const user = await createUser(request.body as Parameters<typeof createUser>[0], actor.userId);
      return reply.status(201).send(user);
    } catch (err: unknown) {
      const e = err as Error & { field?: string; statusCode?: number };
      if (e.statusCode === 409) {
        return reply.status(409).send({ error: 'Conflict', field: e.field });
      }
      throw err;
    }
  });

  // PUT /api/users/:user_id
  app.put('/users/:user_id', { preHandler: [requireItAdmin()] }, async (request, reply) => {
    const { user_id } = request.params as { user_id: string };
    const actor = request.user as JwtPayload;
    const user = await updateUser(user_id, request.body as Record<string, unknown>, actor.userId);
    if (!user) return reply.status(404).send({ error: 'User not found' });
    return user;
  });

  // PATCH /api/users/:user_id
  app.patch('/users/:user_id', { preHandler: [requireItAdmin()] }, async (request, reply) => {
    const { user_id } = request.params as { user_id: string };
    const actor = request.user as JwtPayload;
    const user = await updateUser(user_id, request.body as Record<string, unknown>, actor.userId);
    if (!user) return reply.status(404).send({ error: 'User not found' });
    return user;
  });

  // DELETE /api/users/:user_id
  app.delete('/users/:user_id', { preHandler: [requireItAdmin()] }, async (request, reply) => {
    const { user_id } = request.params as { user_id: string };
    const actor = request.user as JwtPayload;
    const user = await deleteUser(user_id, actor.userId);
    if (!user) return reply.status(404).send({ error: 'User not found' });
    return { message: 'User deactivated', user };
  });

  // GET /api/users/:user_id/history
  app.get('/users/:user_id/history', { preHandler: [requireAudit()] }, async (request, reply) => {
    const { user_id } = request.params as { user_id: string };
    return getUserHistory(user_id, request.query as Record<string, unknown>);
  });

  // GET /api/users/:user_id/apps
  app.get('/users/:user_id/apps', { preHandler: [requireAny()] }, async (request, reply) => {
    const { user_id } = request.params as { user_id: string };
    const { getDb } = await import('../../db/client.js');
    const { userAppAccess } = await import('../../db/schema/applications.js');
    const { eq } = await import('drizzle-orm');
    const db = getDb();
    const access = await db.select().from(userAppAccess).where(eq(userAppAccess.userId, user_id));
    return access;
  });
}
