import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import type { StationService } from '../services/station.service.js';
import type { TelemetryService } from '../services/telemetry.service.js';

const HeartbeatSchema = z.object({
  firmwareVersion: z.string().max(60).optional(),
  rssiDbm: z.number().min(-130).max(0).optional(),
  supplyVoltageV: z.number().min(0).max(2000).optional()
});

const SecurityChannelsSchema = z
  .object({
    acousticHfDb: z.number().min(0).max(160).optional(),
    grinderMatchScore: z.number().min(0).max(100).optional(),
    acousticSpectrum: z.array(z.number().min(0).max(100)).max(32).optional(),
    vibrationG: z.number().min(0).max(20).optional(),
    tiltDeg: z.number().min(0).max(180).optional(),
    hydraulicShock: z.boolean().optional(),
    cableLoopClosed: z.boolean().optional(),
    cableResistanceOhm: z.number().min(0).max(100000).optional(),
    doorTamperOpen: z.boolean().optional(),
    batterySocPct: z.number().min(0).max(100).optional(),
    supplyVoltageV: z.number().min(0).max(2000).optional(),
    rssiDbm: z.number().min(-130).max(0).optional(),
    networkType: z.enum(['4G_LTE', 'WIFI', 'ETHERNET', 'LORA']).optional()
  })
  .optional();

const TelemetryIngestSchema = z.object({
  firmwareVersion: z.string().max(60).optional(),
  metrics: z
    .object({
      powerKw: z.number().min(0).max(5000).optional(),
      voltageV: z.number().min(0).max(5000).optional(),
      currentA: z.number().min(0).max(5000).optional(),
      energyTodayKwh: z.number().min(0).max(100000).optional(),
      temperatureC: z.number().min(-60).max(150).optional(),
      socPct: z.number().min(0).max(100).optional(),
      chargingActive: z.boolean().optional()
    })
    .catchall(z.union([z.string(), z.number(), z.boolean()]))
    .optional(),
  security: SecurityChannelsSchema
});

const DirectAlertSchema = z.object({
  severity: z.enum(['WARNING', 'ALARM']).default('ALARM'),
  triggerCode: z.string().min(2).max(60),
  title: z.string().min(2).max(160),
  message: z.string().min(2).max(600),
  security: SecurityChannelsSchema
});

/**
 * Hardware ingest endpoints authenticated via `X-Device-Key` header (ESP32 / Gateway).
 */
export function registerIngestRoutes(
  app: FastifyInstance,
  stationService: StationService,
  telemetryService: TelemetryService,
  requireDeviceKey: (req: any, rep: any) => Promise<void>
): void {
  app.post(
    '/api/v1/ingest/heartbeat',
    { preHandler: requireDeviceKey },
    async (request) => {
      const body = HeartbeatSchema.parse(request.body ?? {});
      const updated = await telemetryService.recordHeartbeat(
        request.deviceStation!,
        body
      );
      return {
        ok: true,
        station: stationService.toPublicStation(updated, false)
      };
    }
  );

  app.post(
    '/api/v1/ingest/telemetry',
    { preHandler: requireDeviceKey },
    async (request) => {
      const body = TelemetryIngestSchema.parse(request.body ?? {});
      const res = await telemetryService.recordTelemetry(request.deviceStation!, body);
      return {
        ok: true,
        station: stationService.toPublicStation(res.station, false),
        pointId: res.point.id,
        alert: res.alert
      };
    }
  );

  app.post(
    '/api/v1/ingest/alert',
    { preHandler: requireDeviceKey },
    async (request, reply) => {
      const body = DirectAlertSchema.parse(request.body);
      const res = await telemetryService.recordDirectAlert(request.deviceStation!, body);
      reply.code(201);
      return {
        ok: true,
        station: stationService.toPublicStation(res.station, false),
        alert: res.alert
      };
    }
  );
}
