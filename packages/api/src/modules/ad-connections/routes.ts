import { FastifyInstance } from 'fastify';
import { requireAny, requireItAdmin } from '../../shared/rbac.js';
import {
  listAdConnections,
  createAdConnection,
  updateAdConnection,
  testAdConnection,
  triggerAdSync,
  getAdSyncLogs,
  getAdConflicts,
} from './service.js';

export async function adConnectionRoutes(app: FastifyInstance) {
  app.get('/ad-connections', { preHandler: [requireAny()] }, async (request) => {
    return listAdConnections(request.query as Record<string, unknown>);
  });

  app.post('/ad-connections', { preHandler: [requireItAdmin()] }, async (request, reply) => {
    const result = await createAdConnection(request.body as Parameters<typeof createAdConnection>[0]);
    return reply.status(201).send(result);
  });

  app.put('/ad-connections/:config_id', { preHandler: [requireItAdmin()] }, async (request, reply) => {
    const { config_id } = request.params as { config_id: string };
    const result = await updateAdConnection(config_id, request.body as Record<string, unknown>);
    if (!result) return reply.status(404).send({ error: 'Connection not found' });
    return result;
  });

  app.post('/ad-connections/:config_id/test', { preHandler: [requireItAdmin()] }, async (request) => {
    const { config_id } = request.params as { config_id: string };
    return testAdConnection(config_id);
  });

  app.post('/ad-connections/:config_id/sync', { preHandler: [requireItAdmin()] }, async (request, reply) => {
    const { config_id } = request.params as { config_id: string };
    await triggerAdSync(config_id);
    return reply.status(202).send({ message: 'Sync initiated' });
  });

  app.get('/ad-connections/:config_id/logs', { preHandler: [requireAny()] }, async (request) => {
    const { config_id } = request.params as { config_id: string };
    return getAdSyncLogs(config_id, request.query as Record<string, unknown>);
  });

  app.get('/ad-connections/:config_id/conflicts', { preHandler: [requireAny()] }, async (request) => {
    const { config_id } = request.params as { config_id: string };
    return getAdConflicts(config_id);
  });

  app.post('/ad-connections/:config_id/conflicts/:conflict_id/resolve', { preHandler: [requireItAdmin()] }, async (request, reply) => {
    return reply.send({ message: 'Conflict resolved (stub)' });
  });
}
