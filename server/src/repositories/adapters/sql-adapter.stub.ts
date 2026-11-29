import type { AppEnv } from '../../config/env.js';
import type {
  IAlertRepository,
  IDatabaseAdapter,
  ILocationRepository,
  ISessionRepository,
  IStationRepository,
  ITelemetryRepository,
  IUserRepository
} from '../interfaces.js';

/**
 * Blueprint adapter for external SQL / Cloud databases (`postgres`, `sqlite`, `supabase`, `d1`).
 * Once the user supplies the target database provider and connection parameters in `.env`,
 * implement the repository methods using `pg`, `mysql2`, `better-sqlite3`, `@supabase/supabase-js`, or Cloudflare D1 bindings.
 */
export class SqlDatabaseAdapterStub implements IDatabaseAdapter {
  readonly driverName: string;
  private readonly databaseUrl: string;

  constructor(env: AppEnv) {
    this.driverName = env.DB_DRIVER;
    this.databaseUrl = env.DATABASE_URL;
  }

  private notConfigured(): never {
    throw new Error(
      `Database driver "${this.driverName}" selected (DATABASE_URL="${this.databaseUrl ? '***configured***' : 'MISSING'}"), ` +
        `but its provider driver package is not yet wired. ` +
        `Use DB_DRIVER=memory for immediate zero-config startup, or connect the ${this.driverName} adapter using the schema in docs/PLATFORM-ARCHITECTURE.md.`
    );
  }

  async init(): Promise<void> {
    this.notConfigured();
  }

  async close(): Promise<void> {
    // No-op stub
  }

  async healthCheck(): Promise<{ ok: boolean; driver: string; details?: string }> {
    return {
      ok: false,
      driver: this.driverName,
      details: 'SQL driver stub not yet bound to a concrete database client'
    };
  }

  users: IUserRepository = {
    findById: async () => this.notConfigured(),
    findByEmail: async () => this.notConfigured(),
    listAll: async () => this.notConfigured(),
    create: async () => this.notConfigured(),
    update: async () => this.notConfigured(),
    delete: async () => this.notConfigured()
  };

  sessions: ISessionRepository = {
    create: async () => this.notConfigured(),
    findById: async () => this.notConfigured(),
    revoke: async () => this.notConfigured(),
    revokeAllForUser: async () => this.notConfigured()
  };

  locations: ILocationRepository = {
    findById: async () => this.notConfigured(),
    listByOwner: async () => this.notConfigured(),
    listAll: async () => this.notConfigured(),
    create: async () => this.notConfigured(),
    update: async () => this.notConfigured(),
    delete: async () => this.notConfigured()
  };

  stations: IStationRepository = {
    findById: async () => this.notConfigured(),
    findBySerial: async () => this.notConfigured(),
    findByDeviceApiKey: async () => this.notConfigured(),
    list: async () => this.notConfigured(),
    create: async () => this.notConfigured(),
    update: async () => this.notConfigured(),
    delete: async () => this.notConfigured()
  };

  telemetry: ITelemetryRepository = {
    append: async () => this.notConfigured(),
    listByStation: async () => this.notConfigured()
  };

  alerts: IAlertRepository = {
    findById: async () => this.notConfigured(),
    list: async () => this.notConfigured(),
    create: async () => this.notConfigured(),
    update: async () => this.notConfigured()
  };
}
