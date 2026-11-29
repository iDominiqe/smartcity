import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import type { StationService } from '../services/station.service.js';

const CreateLocationSchema = z.object({
  ownerId: z.string().optional(),
  name: z.string().min(2).max(120),
  tag: z.string().min(1).max(40).default('Home'),
  address: z.string().min(2).max(240),
  lat: z.number().min(-90).max(90).nullable().optional(),
  lng: z.number().min(-180).max(180).nullable().optional()
});

const UpdateLocationSchema = CreateLocationSchema.partial();

export function registerLocationRoutes(
  app: FastifyInstance,
  stationService: StationService,
  requireAuth: (req: any, rep: any) => Promise<void>
): void {
  app.get<{ Querystring: { ownerId?: string } }>(
    '/api/v1/locations',
    { preHandler: requireAuth },
    async (request) => {
      const locations = await stationService.listLocations(
        request.authUser!,
        request.query.ownerId
      );
      return { locations };
    }
  );

  app.post(
    '/api/v1/locations',
    { preHandler: requireAuth },
    async (request, reply) => {
      const body = CreateLocationSchema.parse(request.body);
      const location = await stationService.createLocation(request.authUser!, body);
      reply.code(201);
      return { location };
    }
  );

  app.patch<{ Params: { id: string } }>(
    '/api/v1/locations/:id',
    { preHandler: requireAuth },
    async (request) => {
      const body = UpdateLocationSchema.parse(request.body);
      const location = await stationService.updateLocation(
        request.authUser!,
        request.params.id,
        body
      );
      return { location };
    }
  );

  app.delete<{ Params: { id: string } }>(
    '/api/v1/locations/:id',
    { preHandler: requireAuth },
    async (request) => {
      await stationService.deleteLocation(request.authUser!, request.params.id);
      return { ok: true };
    }
  );
}
