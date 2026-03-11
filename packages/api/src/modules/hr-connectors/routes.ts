import { FastifyInstance } from 'fastify';
import { requireAny, requireHrAdmin } from '../../shared/rbac.js';
import {
  listHrConnectors,
  createHrConnector,
  updateHrConnector,
  deleteHrConnector,
  getHrConnectorLogs,
  triggerSync,
  testHrConnector,
} from './service.js';

export async function hrConnectorRoutes(app: FastifyInstance) {
  app.get('/hr-connectors', { preHandler: [requireAny()] }, async (request) => {
    return listHrConnectors(request.query as Record<string, unknown>);
  });

  app.post('/hr-connectors', { preHandler: [requireHrAdmin()] }, async (request, reply) => {
    const result = await createHrConnector(request.body as Parameters<typeof createHrConnector>[0]);
    return reply.status(201).send(result);
  });

  app.put('/hr-connectors/:config_id', { preHandler: [requireHrAdmin()] }, async (request, reply) => {
    const { config_id } = request.params as { config_id: string };
    const result = await updateHrConnector(config_id, request.body as Record<string, unknown>);
    if (!result) return reply.status(404).send({ error: 'Connector not found' });
    return result;
  });

  app.delete('/hr-connectors/:config_id', { preHandler: [requireHrAdmin()] }, async (request, reply) => {
    const { config_id } = request.params as { config_id: string };
    const result = await deleteHrConnector(config_id);
    if (!result) return reply.status(404).send({ error: 'Connector not found' });
    return { message: 'Connector deleted' };
  });

  app.post('/hr-connectors/:config_id/sync', { preHandler: [requireHrAdmin()] }, async (request, reply) => {
    const { config_id } = request.params as { config_id: string };
    await triggerSync(config_id);
    return reply.status(202).send({ message: 'Sync initiated' });
  });

  app.get('/hr-connectors/:config_id/logs', { preHandler: [requireAny()] }, async (request) => {
    const { config_id } = request.params as { config_id: string };
    return getHrConnectorLogs(config_id, request.query as Record<string, unknown>);
  });

  app.post('/hr-connectors/:config_id/test', { preHandler: [requireHrAdmin()] }, async (request) => {
    const { config_id } = request.params as { config_id: string };
    return testHrConnector(config_id);
  });
}
