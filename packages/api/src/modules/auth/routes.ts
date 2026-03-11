import { FastifyInstance } from 'fastify';
import { validateCredentials } from './service.js';

export async function authRoutes(app: FastifyInstance) {
  app.post('/login', {
    schema: {
      body: {
        type: 'object',
        required: ['username', 'password'],
        properties: {
          username: { type: 'string' },
          password: { type: 'string' },
        },
      },
    },
  }, async (request, reply) => {
    const { username, password } = request.body as { username: string; password: string };
    const user = await validateCredentials(username, password);
    if (!user) {
      return reply.status(401).send({ error: 'Invalid credentials' });
    }
    const token = app.jwt.sign(user, { expiresIn: '24h' });
    return reply.send({ token });
  });

  app.post('/logout', async (_request, reply) => {
    return reply.send({ message: 'Logged out successfully' });
  });
}
