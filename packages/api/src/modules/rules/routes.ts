import { FastifyInstance } from 'fastify';
import { requireAny, requireItAdmin, requireAudit } from '../../shared/rbac.js';
import type { JwtPayload } from '../../shared/rbac.js';
import {
  listRules,
  createRule,
  getRuleById,
  updateRule,
  deleteRule,
  simulateRule,
  evaluateRulesForUser,
  getRuleLogs,
} from './service.js';

export async function rulesRoutes(app: FastifyInstance) {
  app.get('/rules', { preHandler: [requireAny()] }, async (request) => {
    return listRules(request.query as Record<string, unknown>);
  });

  app.post('/rules', { preHandler: [requireItAdmin()] }, async (request, reply) => {
    const result = await createRule(request.body as Parameters<typeof createRule>[0]);
    return reply.status(201).send(result);
  });

  // Must be before /:rule_id to avoid conflict
  app.get('/rules/logs', { preHandler: [requireAudit()] }, async (request) => {
    return getRuleLogs(request.query as Record<string, unknown>);
  });

  app.get('/rules/:rule_id', { preHandler: [requireAny()] }, async (request, reply) => {
    const { rule_id } = request.params as { rule_id: string };
    const rule = await getRuleById(rule_id);
    if (!rule) return reply.status(404).send({ error: 'Rule not found' });
    return rule;
  });

  app.put('/rules/:rule_id', { preHandler: [requireItAdmin()] }, async (request, reply) => {
    const { rule_id } = request.params as { rule_id: string };
    const result = await updateRule(rule_id, request.body as Record<string, unknown>);
    if (!result) return reply.status(404).send({ error: 'Rule not found' });
    return result;
  });

  app.delete('/rules/:rule_id', { preHandler: [requireItAdmin()] }, async (request, reply) => {
    const { rule_id } = request.params as { rule_id: string };
    const result = await deleteRule(rule_id);
    if (!result) return reply.status(404).send({ error: 'Rule not found' });
    return { message: 'Rule deactivated' };
  });

  app.post('/rules/:rule_id/simulate', { preHandler: [requireAny()] }, async (request, reply) => {
    const { rule_id } = request.params as { rule_id: string };
    const result = await simulateRule(rule_id, request.body as Record<string, unknown>);
    if (!result) return reply.status(404).send({ error: 'Rule not found' });
    return result;
  });

  app.post('/rules/evaluate/:user_id', { preHandler: [requireItAdmin()] }, async (request, reply) => {
    const { user_id } = request.params as { user_id: string };
    const actor = request.user as JwtPayload;
    const result = await evaluateRulesForUser(user_id, actor.userId);
    if (!result) return reply.status(404).send({ error: 'User not found' });
    return result;
  });
}
