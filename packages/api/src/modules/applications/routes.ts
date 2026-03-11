import { FastifyInstance } from 'fastify';
import { requireAny, requireItAdmin } from '../../shared/rbac.js';
import type { JwtPayload } from '../../shared/rbac.js';
import {
  listApplications,
  createApplication,
  getApplicationById,
  updateApplication,
  deleteApplication,
  getSsoConfig,
  upsertSsoConfig,
  listAppUsers,
  grantAccess,
  revokeAccess,
  getAppAuditLog,
} from './service.js';

export async function applicationRoutes(app: FastifyInstance) {
  app.get('/apps', { preHandler: [requireAny()] }, async (request) => {
    return listApplications(request.query as Record<string, unknown>);
  });

  app.post('/apps', { preHandler: [requireItAdmin()] }, async (request, reply) => {
    const result = await createApplication(request.body as Parameters<typeof createApplication>[0]);
    return reply.status(201).send(result);
  });

  app.get('/apps/:app_id', { preHandler: [requireAny()] }, async (request, reply) => {
    const { app_id } = request.params as { app_id: string };
    const app_record = await getApplicationById(app_id);
    if (!app_record) return reply.status(404).send({ error: 'Application not found' });
    return app_record;
  });

  app.put('/apps/:app_id', { preHandler: [requireItAdmin()] }, async (request, reply) => {
    const { app_id } = request.params as { app_id: string };
    const result = await updateApplication(app_id, request.body as Record<string, unknown>);
    if (!result) return reply.status(404).send({ error: 'Application not found' });
    return result;
  });

  app.delete('/apps/:app_id', { preHandler: [requireItAdmin()] }, async (request, reply) => {
    const { app_id } = request.params as { app_id: string };
    const result = await deleteApplication(app_id);
    if (!result) return reply.status(404).send({ error: 'Application not found' });
    return { message: 'Application deactivated' };
  });

  app.get('/apps/:app_id/sso', { preHandler: [requireAny()] }, async (request, reply) => {
    const { app_id } = request.params as { app_id: string };
    const config = await getSsoConfig(app_id);
    if (!config) return reply.status(404).send({ error: 'SSO config not found' });
    return config;
  });

  app.put('/apps/:app_id/sso', { preHandler: [requireItAdmin()] }, async (request, reply) => {
    const { app_id } = request.params as { app_id: string };
    const result = await upsertSsoConfig(app_id, request.body as Parameters<typeof upsertSsoConfig>[1]);
    return result;
  });

  app.get('/apps/:app_id/users', { preHandler: [requireAny()] }, async (request) => {
    const { app_id } = request.params as { app_id: string };
    return listAppUsers(app_id, request.query as Record<string, unknown>);
  });

  app.post('/apps/:app_id/users/:user_id/grant', { preHandler: [requireItAdmin()] }, async (request, reply) => {
    const { app_id, user_id } = request.params as { app_id: string; user_id: string };
    const actor = request.user as JwtPayload;
    const result = await grantAccess(app_id, user_id, actor.userId);
    return result;
  });

  app.post('/apps/:app_id/users/:user_id/revoke', { preHandler: [requireItAdmin()] }, async (request, reply) => {
    const { app_id, user_id } = request.params as { app_id: string; user_id: string };
    const actor = request.user as JwtPayload;
    const result = await revokeAccess(app_id, user_id, actor.userId);
    if (!result) return reply.status(404).send({ error: 'Active access record not found' });
    return result;
  });

  app.get('/apps/:app_id/audit', { preHandler: [requireAny()] }, async (request) => {
    const { app_id } = request.params as { app_id: string };
    return getAppAuditLog(app_id, request.query as Record<string, unknown>);
  });
}
