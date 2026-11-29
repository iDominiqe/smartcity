import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import type { UserService } from '../services/user.service.js';

const CreateUserSchema = z.object({
  email: z.string().email(),
  fullName: z.string().min(2).max(120),
  password: z.string().min(6).max(128),
  role: z.enum(['ADMIN', 'USER']).default('USER'),
  preferredLang: z.enum(['en', 'ro', 'fr', 'ru', 'bg']).optional()
});

const UpdateUserSchema = z.object({
  fullName: z.string().min(2).max(120).optional(),
  role: z.enum(['ADMIN', 'USER']).optional(),
  isActive: z.boolean().optional(),
  preferredLang: z.enum(['en', 'ro', 'fr', 'ru', 'bg']).optional(),
  password: z.string().min(6).max(128).optional()
});

export function registerUserRoutes(
  app: FastifyInstance,
  userService: UserService,
  requireAdmin: (req: any, rep: any) => Promise<void>
): void {
  app.get(
    '/api/v1/admin/users',
    { preHandler: requireAdmin },
    async () => {
      const users = await userService.listUsers();
      return { users };
    }
  );

  app.post(
    '/api/v1/admin/users',
    { preHandler: requireAdmin },
    async (request, reply) => {
      const body = CreateUserSchema.parse(request.body);
      const user = await userService.createUser(body);
      reply.code(201);
      return { user };
    }
  );

  app.patch<{ Params: { id: string } }>(
    '/api/v1/admin/users/:id',
    { preHandler: requireAdmin },
    async (request) => {
      const body = UpdateUserSchema.parse(request.body);
      const user = await userService.updateUser(
        request.params.id,
        request.authUser!.userId,
        body
      );
      return { user };
    }
  );

  app.delete<{ Params: { id: string } }>(
    '/api/v1/admin/users/:id',
    { preHandler: requireAdmin },
    async (request) => {
      await userService.deleteUser(request.params.id, request.authUser!.userId);
      return { ok: true };
    }
  );
}
