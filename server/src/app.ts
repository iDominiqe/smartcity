import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import cors from '@fastify/cors';
import fastifyStatic from '@fastify/static';
import websocket from '@fastify/websocket';
import Fastify, { type FastifyInstance } from 'fastify';
import { ZodError } from 'zod';
import type { AppEnv } from './config/env.js';
import { createAuthGuards } from './middleware/auth.middleware.js';
import { createDatabaseAdapter } from './repositories/factory.js';
import type { IDatabaseAdapter } from './repositories/interfaces.js';
import { registerAlertRoutes } from './routes/alerts.routes.js';
import { registerAuthRoutes } from './routes/auth.routes.js';
import { registerIngestRoutes } from './routes/ingest.routes.js';
import { registerLocationRoutes } from './routes/locations.routes.js';
import { registerRealtimeRoutes } from './routes/realtime.routes.js';
import { registerStationRoutes } from './routes/stations.routes.js';
import { registerUserRoutes } from './routes/users.routes.js';
import { AuthService } from './services/auth.service.js';
import { RealtimeService } from './services/realtime.service.js';
import { StationService } from './services/station.service.js';
import { TelemetryService } from './services/telemetry.service.js';
import { UserService } from './services/user.service.js';
import { AppError } from './utils/errors.js';

export interface AppContext {
  app: FastifyInstance;
  db: IDatabaseAdapter;
  realtime: RealtimeService;
  telemetryService: TelemetryService;
  stopWatchdog: () => void;
}

export async function buildApp(env: AppEnv): Promise<AppContext> {
  const app = Fastify({
    logger: env.NODE_ENV !== 'test'
  });

  const allowedOrigins = env.CORS_ORIGINS.split(',')
    .map((o) => o.trim())
    .filter(Boolean);

  await app.register(cors, {
    origin: (origin, cb) => {
      if (
        !origin ||
        allowedOrigins.includes('*') ||
        allowedOrigins.includes(origin) ||
        origin.startsWith('capacitor://') ||
        origin.startsWith('http://localhost') ||
        origin.startsWith('http://127.0.0.1')
      ) {
        cb(null, true);
        return;
      }
      cb(new Error(`Origin ${origin} not allowed by CORS`), false);
    },
    credentials: true
  });

  await app.register(websocket);

  const db = createDatabaseAdapter(env);
  await db.init();

  const realtime = new RealtimeService();
  const authService = new AuthService(db, env);
  const userService = new UserService(db);
  const stationService = new StationService(db, env);
  const telemetryService = new TelemetryService(db, stationService, realtime);
  const { requireAuth, requireRole, requireDeviceKey } = createAuthGuards(authService, db);
  const requireAdmin = requireRole('ADMIN');

  app.setErrorHandler((err, _request, reply) => {
    if (err instanceof AppError) {
      reply.code(err.statusCode).send({
        error: err.code,
        message: err.message
      });
      return;
    }
    if (err instanceof ZodError) {
      reply.code(400).send({
        error: 'VALIDATION_ERROR',
        message: 'Invalid request payload.',
        issues: err.issues
      });
      return;
    }
    app.log.error(err);
    reply.code(500).send({
      error: 'INTERNAL_SERVER_ERROR',
      message: env.NODE_ENV === 'production' ? 'Unexpected server error.' : String(err)
    });
  });

  app.get('/api/v1/health', async () => {
    const dbHealth = await db.healthCheck();
    return {
      ok: dbHealth.ok,
      service: 'smartcity-led-platform',
      driver: dbHealth.driver,
      details: dbHealth.details,
      realtime: realtime.getStats(),
      timestamp: new Date().toISOString()
    };
  });

  registerAuthRoutes(app, authService, requireAuth);
  registerUserRoutes(app, userService, requireAdmin);
  registerLocationRoutes(app, stationService, requireAuth);
  registerStationRoutes(app, stationService, telemetryService, requireAuth);
  registerAlertRoutes(app, telemetryService, requireAuth);
  registerIngestRoutes(app, stationService, telemetryService, requireDeviceKey);
  registerRealtimeRoutes(app, authService, db, realtime);

  if (env.SERVE_PORTAL_STATIC) {
    const here = path.dirname(fileURLToPath(import.meta.url));
    const portalDir = path.resolve(here, '../..', 'portal');
    if (fs.existsSync(portalDir)) {
      await app.register(fastifyStatic, {
        root: portalDir,
        prefix: '/portal/',
        decorateReply: false
      });
      app.get('/', async (_req, reply) => {
        reply.redirect('/portal/');
      });
    }
  }

  const watchdogTimer = setInterval(() => {
    telemetryService.runOfflineWatchdog().catch((err) => {
      app.log.error(err, 'Offline watchdog failure');
    });
  }, 10_000);

  return {
    app,
    db,
    realtime,
    telemetryService,
    stopWatchdog: () => clearInterval(watchdogTimer)
  };
}
