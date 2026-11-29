import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import type { AssetType } from '../domain/types.js';
import type { StationService } from '../services/station.service.js';
import type { TelemetryService } from '../services/telemetry.service.js';

const AssetTypeEnum = z.enum([
  'EV_CHARGER_ALARM',
  'SOLAR_PV',
  'SMART_PARKING',
  'WIND_TURBINE',
  'HVAC_AC'
]);

const CreateStationSchema = z.object({
  ownerId: z.string().optional(),
  locationId: z.string().nullable().optional(),
  serialNumber: z.string().min(3).max(80),
  name: z.string().min(2).max(140),
  assetType: AssetTypeEnum.default('EV_CHARGER_ALARM'),
  model: z.string().max(140).optional(),
  address: z.string().max(240).optional(),
  locationTag: z.string().max(40).optional(),
  firmwareVersion: z.string().max(60).optional(),
  metadata: z.record(z.unknown()).optional()
});

const UpdateStationSchema = z.object({
  ownerId: z.string().optional(),
  locationId: z.string().nullable().optional(),
  name: z.string().min(2).max(140).optional(),
  assetType: AssetTypeEnum.optional(),
  model: z.string().max(140).optional(),
  address: z.string().max(240).optional(),
  locationTag: z.string().max(40).optional(),
  firmwareVersion: z.string().max(60).optional(),
  metadata: z.record(z.unknown()).optional()
});

const SimulateSchema = z.object({
  scenario: z.enum(['NORMAL', 'WARNING_NOISE', 'ALARM_GRINDER_CUT', 'ALARM_DOOR_TAMPER'])
});

export function registerStationRoutes(
  app: FastifyInstance,
  stationService: StationService,
  telemetryService: TelemetryService,
  requireAuth: (req: any, rep: any) => Promise<void>
): void {
  app.get<{
    Querystring: { ownerId?: string; assetType?: AssetType; locationId?: string };
  }>(
    '/api/v1/stations',
    { preHandler: requireAuth },
    async (request) => {
      const stations = await stationService.listStations(request.authUser!, {
        ownerId: request.query.ownerId,
        assetType: request.query.assetType,
        locationId: request.query.locationId
      });
      return { stations };
    }
  );

  app.get<{ Params: { id: string } }>(
    '/api/v1/stations/:id',
    { preHandler: requireAuth },
    async (request) => {
      const station = await stationService.getStation(
        request.authUser!,
        request.params.id
      );
      return { station };
    }
  );

  app.post(
    '/api/v1/stations',
    { preHandler: requireAuth },
    async (request, reply) => {
      const body = CreateStationSchema.parse(request.body);
      const station = await stationService.createStation(request.authUser!, body);
      reply.code(201);
      return { station };
    }
  );

  app.patch<{ Params: { id: string } }>(
    '/api/v1/stations/:id',
    { preHandler: requireAuth },
    async (request) => {
      const body = UpdateStationSchema.parse(request.body);
      const station = await stationService.updateStation(
        request.authUser!,
        request.params.id,
        body
      );
      return { station };
    }
  );

  app.delete<{ Params: { id: string } }>(
    '/api/v1/stations/:id',
    { preHandler: requireAuth },
    async (request) => {
      await stationService.deleteStation(request.authUser!, request.params.id);
      return { ok: true };
    }
  );

  app.get<{ Params: { id: string }; Querystring: { limit?: string } }>(
    '/api/v1/stations/:id/telemetry',
    { preHandler: requireAuth },
    async (request) => {
      const limit = Math.min(200, Math.max(1, Number(request.query.limit ?? 40)));
      const points = await telemetryService.listStationTelemetry(
        request.authUser!,
        request.params.id,
        limit
      );
      return { points };
    }
  );

  app.post<{ Params: { id: string } }>(
    '/api/v1/stations/:id/reset-alarm',
    { preHandler: requireAuth },
    async (request) => {
      const res = await telemetryService.resetStationAlarm(
        request.authUser!,
        request.params.id
      );
      return {
        station: stationService.toPublicStation(res.station, true),
        resolvedCount: res.resolvedCount
      };
    }
  );

  // Authorized dashboard simulator that feeds realistic ESP32 payloads into the exact ingest pipeline
  app.post<{ Params: { id: string } }>(
    '/api/v1/stations/:id/simulate',
    { preHandler: requireAuth },
    async (request) => {
      const st = await stationService.requireAccessibleStation(
        request.authUser!,
        request.params.id
      );
      const { scenario } = SimulateSchema.parse(request.body);

      if (scenario === 'NORMAL') {
        const res = await telemetryService.recordTelemetry(st, {
          metrics: { powerKw: st.assetType === 'EV_CHARGER_ALARM' ? 46.2 : st.latestMetrics.powerKw || 18.4, chargingActive: true },
          security: {
            acousticHfDb: 36.4,
            grinderMatchScore: 2,
            acousticSpectrum: [16, 14, 13, 11, 9, 8, 7, 6],
            vibrationG: 0.04,
            tiltDeg: 0.1,
            hydraulicShock: false,
            cableLoopClosed: true,
            cableResistanceOhm: 0.39,
            doorTamperOpen: false,
            rssiDbm: -55
          }
        });
        return { station: stationService.toPublicStation(res.station, true), alert: res.alert };
      }

      if (scenario === 'WARNING_NOISE') {
        const res = await telemetryService.recordTelemetry(st, {
          security: {
            acousticHfDb: 81.4,
            grinderMatchScore: 58,
            acousticSpectrum: [38, 46, 62, 74, 82, 79, 64, 51],
            vibrationG: 0.91,
            tiltDeg: 2.3,
            hydraulicShock: false,
            cableLoopClosed: true,
            doorTamperOpen: false,
            rssiDbm: -61
          }
        });
        return { station: stationService.toPublicStation(res.station, true), alert: res.alert };
      }

      if (scenario === 'ALARM_DOOR_TAMPER') {
        const res = await telemetryService.recordTelemetry(st, {
          metrics: { powerKw: 0, chargingActive: false },
          security: {
            acousticHfDb: 86.0,
            grinderMatchScore: 32,
            acousticSpectrum: [58, 64, 52, 48, 44, 38, 30, 26],
            vibrationG: 1.65,
            tiltDeg: 6.4,
            hydraulicShock: false,
            cableLoopClosed: true,
            doorTamperOpen: true,
            rssiDbm: -64
          }
        });
        return { station: stationService.toPublicStation(res.station, true), alert: res.alert };
      }

      // ALARM_GRINDER_CUT
      const res = await telemetryService.recordTelemetry(st, {
        metrics: { powerKw: 0, chargingActive: false },
        security: {
          acousticHfDb: 108.6,
          grinderMatchScore: 96,
          acousticSpectrum: [52, 66, 78, 91, 98, 95, 89, 82],
          vibrationG: 2.74,
          tiltDeg: 5.2,
          hydraulicShock: true,
          cableLoopClosed: false,
          cableResistanceOhm: 9999,
          doorTamperOpen: true,
          rssiDbm: -68
        }
      });
      return { station: stationService.toPublicStation(res.station, true), alert: res.alert };
    }
  );
}
