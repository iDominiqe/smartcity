import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import type { AuthService } from '../services/auth.service.js';

const LoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1)
});

const RefreshSchema = z.object({
  refreshToken: z.string().min(10)
});

const LogoutSchema = z.object({
  refreshToken: z.string().optional()
});

export function registerAuthRoutes(
  app: FastifyInstance,
  authService: AuthService,
  requireAuth: (req: any, rep: any) => Promise<void>
): void {
  app.post('/api/v1/auth/login', async (request) => {
    const body = LoginSchema.parse(request.body);
    const ua = request.headers['user-agent'] ?? null;
    return authService.login(body.email, body.password, ua);
  });

  app.post('/api/v1/auth/refresh', async (request) => {
    const body = RefreshSchema.parse(request.body);
    const ua = request.headers['user-agent'] ?? null;
    return authService.refresh(body.refreshToken, ua);
  });

  app.post('/api/v1/auth/logout', async (request) => {
    const body = LogoutSchema.parse(request.body ?? {});
    await authService.logout(body.refreshToken);
    return { ok: true };
  });

  app.get(
    '/api/v1/auth/me',
    { preHandler: requireAuth },
    async (request) => {
      const user = await authService.getProfile(request.authUser!.userId);
      return { user };
    }
  );
}
