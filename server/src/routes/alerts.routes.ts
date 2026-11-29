import type { FastifyInstance } from 'fastify';
import type { AlertSeverity, AlertStatus } from '../domain/types.js';
import type { TelemetryService } from '../services/telemetry.service.js';

export function registerAlertRoutes(
  app: FastifyInstance,
  telemetryService: TelemetryService,
  requireAuth: (req: any, rep: any) => Promise<void>
): void {
  app.get<{
    Querystring: {
      stationId?: string;
      status?: AlertStatus;
      severity?: AlertSeverity;
      limit?: string;
    };
  }>(
    '/api/v1/alerts',
    { preHandler: requireAuth },
    async (request) => {
      const alerts = await telemetryService.listAlerts(request.authUser!, {
        stationId: request.query.stationId,
        status: request.query.status,
        severity: request.query.severity,
        limit: request.query.limit ? Number(request.query.limit) : 100
      });
      return { alerts };
    }
  );

  app.post<{ Params: { id: string } }>(
    '/api/v1/alerts/:id/acknowledge',
    { preHandler: requireAuth },
    async (request) => {
      const alert = await telemetryService.acknowledgeAlert(
        request.authUser!,
        request.params.id
      );
      return { alert };
    }
  );

  app.post<{ Params: { id: string } }>(
    '/api/v1/alerts/:id/resolve',
    { preHandler: requireAuth },
    async (request) => {
      const alert = await telemetryService.resolveAlert(
        request.authUser!,
        request.params.id
      );
      return { alert };
    }
  );
}
