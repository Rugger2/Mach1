import Fastify from 'fastify';
import cors from '@fastify/cors';
import { registerAuditHook } from './shared/audit.js';
import { eventBus } from './shared/event-bus.js';
import { healthRoutes } from './modules/health/routes.js';
import { authRoutes } from './modules/auth/routes.js';
import { userRoutes } from './modules/users/routes.js';
import { hrConnectorRoutes } from './modules/hr-connectors/routes.js';
import { applicationRoutes } from './modules/applications/routes.js';
import { rulesRoutes } from './modules/rules/routes.js';
import { adConnectionRoutes } from './modules/ad-connections/routes.js';
import { getDb } from './db/client.js';
import { userAppAccess } from './db/schema/applications.js';
import { eq, and } from 'drizzle-orm';

export async function buildApp() {
  const app = Fastify({
    logger: {
      level: process.env.LOG_LEVEL ?? 'info',
      transport: process.env.NODE_ENV === 'development'
        ? { target: 'pino-pretty', options: { colorize: true } }
        : undefined,
    },
    genReqId: () => crypto.randomUUID(),
  });

  await app.register(cors, {
    origin: true,
    credentials: true,
  });

  // Register JWT plugin
  await app.register(import('@fastify/jwt'), {
    secret: process.env.JWT_SECRET ?? 'fallback-secret',
  });

  // Decorate request with user
  app.decorateRequest('user', null);

  // JWT verification hook for protected routes
  app.addHook('onRequest', async (request, reply) => {
    const publicPaths = ['/health', '/api/auth/login'];
    if (publicPaths.some(p => request.url === p || request.url.startsWith(p))) {
      return;
    }
    if (!request.url.startsWith('/api/')) return;

    try {
      await request.jwtVerify();
      request.user = request.jwtDecode();
    } catch (err) {
      reply.status(401).send({ error: 'Unauthorized' });
    }
  });

  // Register audit hook
  registerAuditHook(app);

  // Wire event bus subscriptions
  wireEventSubscriptions();

  // Register routes
  await app.register(healthRoutes);
  await app.register(async (instance) => {
    await instance.register(authRoutes, { prefix: '/api/auth' });
    await instance.register(userRoutes, { prefix: '/api' });
    await instance.register(hrConnectorRoutes, { prefix: '/api' });
    await instance.register(applicationRoutes, { prefix: '/api' });
    await instance.register(rulesRoutes, { prefix: '/api' });
    await instance.register(adConnectionRoutes, { prefix: '/api' });
  });

  return app;
}

function wireEventSubscriptions() {
  // On termination: revoke all user app access
  eventBus.on('user.status.changed', async (event) => {
    if (event.newStatus === 'Terminated' || event.newStatus === 'Suspended') {
      const db = getDb();
      const newStatus = event.newStatus === 'Terminated' ? 'revoked' : 'suspended';
      await db
        .update(userAppAccess)
        .set({
          accessStatus: newStatus,
          revokedAt: new Date(),
          revokedBy: 'system',
        })
        .where(
          and(
            eq(userAppAccess.userId, event.userId),
            eq(userAppAccess.accessStatus, 'active')
          )
        );
    }
  });
}
