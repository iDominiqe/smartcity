import type { FastifyInstance } from 'fastify';
import type { IDatabaseAdapter } from '../repositories/interfaces.js';
import type { AuthService } from '../services/auth.service.js';
import type { RealtimeService } from '../services/realtime.service.js';

export function registerRealtimeRoutes(
  app: FastifyInstance,
  authService: AuthService,
  db: IDatabaseAdapter,
  realtime: RealtimeService
): void {
  // WebSocket stream authenticated via `?token=<accessToken>`
  app.get<{ Querystring: { token?: string } }>(
    '/ws',
    { websocket: true },
    async (socket, request) => {
      const token = request.query?.token;
      if (!token) {
        socket.close(4001, 'Missing token');
        return;
      }

      const payload = authService.verifyAccessToken(token);
      if (!payload) {
        socket.close(4001, 'Invalid or expired token');
        return;
      }

      const user = await db.users.findById(payload.sub);
      if (!user || !user.isActive) {
        socket.close(4003, 'User inactive');
        return;
      }

      realtime.addWsClient(socket, user.id, user.role);
    }
  );

  // Server-Sent Events (SSE) fallback authenticated via `?token=<accessToken>`
  app.get<{ Querystring: { token?: string } }>(
    '/api/v1/stream',
    async (request, reply) => {
      const headerAuth = request.headers.authorization?.startsWith('Bearer ')
        ? request.headers.authorization.slice(7).trim()
        : undefined;
      const token = request.query?.token || headerAuth;
      if (!token) {
        reply.code(401).send({ error: 'MISSING_TOKEN', message: 'Token required.' });
        return;
      }

      const payload = authService.verifyAccessToken(token);
      if (!payload) {
        reply.code(401).send({ error: 'INVALID_TOKEN', message: 'Invalid or expired token.' });
        return;
      }

      const user = await db.users.findById(payload.sub);
      if (!user || !user.isActive) {
        reply.code(403).send({ error: 'USER_INACTIVE', message: 'User inactive.' });
        return;
      }

      reply.hijack();
      reply.raw.writeHead(200, {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache, no-transform',
        Connection: 'keep-alive',
        'Access-Control-Allow-Origin': '*'
      });
      realtime.addSseClient(reply.raw, user.id, user.role);

      const keepAlive = setInterval(() => {
        if (!reply.raw.writableEnded) {
          reply.raw.write(': keepalive\n\n');
        }
      }, 20_000);

      reply.raw.on('close', () => {
        clearInterval(keepAlive);
      });
    }
  );
}
