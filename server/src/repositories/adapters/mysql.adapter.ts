import mysql, { type Pool, type PoolOptions, type RowDataPacket } from 'mysql2/promise';
import type { AppEnv } from '../../config/env.js';
import { DEFAULT_SECURITY_CHANNELS } from '../../domain/telemetry-analyzer.js';
import type {
  AlertEvent,
  AlertSeverity,
  AlertStatus,
  AssetMetrics,
  AssetType,
  ConnectionStatus,
  Location,
  SecurityChannels,
  SecurityState,
  Session,
  Station,
  SupportedLang,
  TelemetryPoint,
  User,
  UserRole
} from '../../domain/types.js';
import type {
  AlertFilter,
  IAlertRepository,
  IDatabaseAdapter,
  ILocationRepository,
  ISessionRepository,
  IStationRepository,
  ITelemetryRepository,
  IUserRepository,
  StationFilter
} from '../interfaces.js';
import { buildDemoSeedData } from '../seed-data.js';

function parseJsonField<T>(raw: unknown, fallback: T): T {
  if (raw === null || raw === undefined) return fallback;
  if (typeof raw === 'object') return raw as T;
  if (typeof raw === 'string') {
    try {
      return JSON.parse(raw) as T;
    } catch {
      return fallback;
    }
  }
  return fallback;
}

function mapUserRow(r: RowDataPacket): User {
  return {
    id: String(r.id),
    email: String(r.email),
    fullName: String(r.full_name),
    role: String(r.role) as UserRole,
    passwordHash: String(r.password_hash),
    isActive: Boolean(r.is_active),
    preferredLang: String(r.preferred_lang) as SupportedLang,
    createdAt: String(r.created_at),
    updatedAt: String(r.updated_at)
  };
}

function mapSessionRow(r: RowDataPacket): Session {
  return {
    id: String(r.id),
    userId: String(r.user_id),
    refreshTokenHash: String(r.refresh_token_hash),
    expiresAt: String(r.expires_at),
    revokedAt: r.revoked_at ? String(r.revoked_at) : null,
    userAgent: r.user_agent ? String(r.user_agent) : null,
    createdAt: String(r.created_at)
  };
}

function mapLocationRow(r: RowDataPacket): Location {
  return {
    id: String(r.id),
    ownerId: String(r.owner_id),
    name: String(r.name),
    tag: String(r.tag),
    address: String(r.address),
    lat: r.lat !== null && r.lat !== undefined ? Number(r.lat) : null,
    lng: r.lng !== null && r.lng !== undefined ? Number(r.lng) : null,
    createdAt: String(r.created_at),
    updatedAt: String(r.updated_at)
  };
}

function mapStationRow(r: RowDataPacket): Station {
  return {
    id: String(r.id),
    ownerId: String(r.owner_id),
    locationId: r.location_id ? String(r.location_id) : null,
    serialNumber: String(r.serial_number),
    name: String(r.name),
    assetType: String(r.asset_type) as AssetType,
    model: String(r.model),
    address: String(r.address),
    locationTag: String(r.location_tag),
    deviceApiKey: String(r.device_api_key),
    connectionStatus: String(r.connection_status) as ConnectionStatus,
    securityState: String(r.security_state) as SecurityState,
    lastHeartbeatAt: r.last_heartbeat_at ? String(r.last_heartbeat_at) : null,
    firmwareVersion: String(r.firmware_version),
    metadata: parseJsonField<Record<string, unknown>>(r.metadata, {}),
    latestMetrics: parseJsonField<AssetMetrics>(r.latest_metrics, { powerKw: 0 }),
    latestSecurity: parseJsonField<SecurityChannels>(r.latest_security, {
      ...DEFAULT_SECURITY_CHANNELS
    }),
    createdAt: String(r.created_at),
    updatedAt: String(r.updated_at)
  };
}

function mapTelemetryRow(r: RowDataPacket): TelemetryPoint {
  return {
    id: String(r.id),
    stationId: String(r.station_id),
    assetType: String(r.asset_type) as AssetType,
    recordedAt: String(r.recorded_at),
    powerKw: Number(r.power_kw ?? 0),
    metrics: parseJsonField<AssetMetrics>(r.metrics, { powerKw: 0 }),
    security: parseJsonField<SecurityChannels>(r.security, {
      ...DEFAULT_SECURITY_CHANNELS
    })
  };
}

function mapAlertRow(r: RowDataPacket): AlertEvent {
  return {
    id: String(r.id),
    stationId: String(r.station_id),
    ownerId: String(r.owner_id),
    severity: String(r.severity) as AlertSeverity,
    status: String(r.status) as AlertStatus,
    triggerCode: String(r.trigger_code),
    title: String(r.title),
    message: String(r.message),
    signatureSnapshot: parseJsonField<Partial<SecurityChannels>>(
      r.signature_snapshot,
      {}
    ),
    acknowledgedBy: r.acknowledged_by ? String(r.acknowledged_by) : null,
    acknowledgedAt: r.acknowledged_at ? String(r.acknowledged_at) : null,
    resolvedBy: r.resolved_by ? String(r.resolved_by) : null,
    resolvedAt: r.resolved_at ? String(r.resolved_at) : null,
    createdAt: String(r.created_at)
  };
}

const SCHEMA_STATEMENTS = [
  `CREATE TABLE IF NOT EXISTS users (
    id VARCHAR(32) NOT NULL PRIMARY KEY,
    email VARCHAR(255) NOT NULL,
    full_name VARCHAR(120) NOT NULL,
    role VARCHAR(16) NOT NULL DEFAULT 'USER',
    password_hash VARCHAR(255) NOT NULL,
    is_active TINYINT(1) NOT NULL DEFAULT 1,
    preferred_lang VARCHAR(8) NOT NULL DEFAULT 'en',
    created_at VARCHAR(40) NOT NULL,
    updated_at VARCHAR(40) NOT NULL,
    UNIQUE KEY uq_users_email (email)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS sessions (
    id VARCHAR(32) NOT NULL PRIMARY KEY,
    user_id VARCHAR(32) NOT NULL,
    refresh_token_hash VARCHAR(64) NOT NULL,
    expires_at VARCHAR(40) NOT NULL,
    revoked_at VARCHAR(40) NULL,
    user_agent VARCHAR(255) NULL,
    created_at VARCHAR(40) NOT NULL,
    KEY idx_sessions_user (user_id),
    CONSTRAINT fk_sessions_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS locations (
    id VARCHAR(32) NOT NULL PRIMARY KEY,
    owner_id VARCHAR(32) NOT NULL,
    name VARCHAR(120) NOT NULL,
    tag VARCHAR(40) NOT NULL,
    address VARCHAR(240) NOT NULL,
    lat DECIMAL(9,6) NULL,
    lng DECIMAL(9,6) NULL,
    created_at VARCHAR(40) NOT NULL,
    updated_at VARCHAR(40) NOT NULL,
    KEY idx_locations_owner (owner_id),
    CONSTRAINT fk_locations_owner FOREIGN KEY (owner_id) REFERENCES users (id) ON DELETE CASCADE
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS stations (
    id VARCHAR(32) NOT NULL PRIMARY KEY,
    owner_id VARCHAR(32) NOT NULL,
    location_id VARCHAR(32) NULL,
    serial_number VARCHAR(80) NOT NULL,
    name VARCHAR(140) NOT NULL,
    asset_type VARCHAR(32) NOT NULL DEFAULT 'EV_CHARGER_ALARM',
    model VARCHAR(140) NOT NULL,
    address VARCHAR(240) NOT NULL,
    location_tag VARCHAR(40) NOT NULL,
    device_api_key VARCHAR(64) NOT NULL,
    connection_status VARCHAR(16) NOT NULL DEFAULT 'OFFLINE',
    security_state VARCHAR(16) NOT NULL DEFAULT 'NORMAL',
    last_heartbeat_at VARCHAR(40) NULL,
    firmware_version VARCHAR(60) NOT NULL,
    metadata LONGTEXT NOT NULL,
    latest_metrics LONGTEXT NOT NULL,
    latest_security LONGTEXT NOT NULL,
    created_at VARCHAR(40) NOT NULL,
    updated_at VARCHAR(40) NOT NULL,
    UNIQUE KEY uq_stations_serial (serial_number),
    UNIQUE KEY uq_stations_device_key (device_api_key),
    KEY idx_stations_owner (owner_id),
    KEY idx_stations_asset_type (asset_type),
    KEY idx_stations_security (security_state),
    CONSTRAINT fk_stations_owner FOREIGN KEY (owner_id) REFERENCES users (id) ON DELETE CASCADE,
    CONSTRAINT fk_stations_location FOREIGN KEY (location_id) REFERENCES locations (id) ON DELETE SET NULL
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS telemetry_points (
    id VARCHAR(32) NOT NULL PRIMARY KEY,
    station_id VARCHAR(32) NOT NULL,
    asset_type VARCHAR(32) NOT NULL,
    recorded_at VARCHAR(40) NOT NULL,
    power_kw DOUBLE NOT NULL DEFAULT 0,
    metrics LONGTEXT NOT NULL,
    security LONGTEXT NOT NULL,
    KEY idx_telemetry_station_time (station_id, recorded_at),
    CONSTRAINT fk_telemetry_station FOREIGN KEY (station_id) REFERENCES stations (id) ON DELETE CASCADE
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS alert_events (
    id VARCHAR(32) NOT NULL PRIMARY KEY,
    station_id VARCHAR(32) NOT NULL,
    owner_id VARCHAR(32) NOT NULL,
    severity VARCHAR(16) NOT NULL,
    status VARCHAR(16) NOT NULL DEFAULT 'OPEN',
    trigger_code VARCHAR(60) NOT NULL,
    title VARCHAR(200) NOT NULL,
    message TEXT NOT NULL,
    signature_snapshot LONGTEXT NOT NULL,
    acknowledged_by VARCHAR(32) NULL,
    acknowledged_at VARCHAR(40) NULL,
    resolved_by VARCHAR(32) NULL,
    resolved_at VARCHAR(40) NULL,
    created_at VARCHAR(40) NOT NULL,
    KEY idx_alerts_station (station_id),
    KEY idx_alerts_owner (owner_id),
    KEY idx_alerts_status (status),
    CONSTRAINT fk_alerts_station FOREIGN KEY (station_id) REFERENCES stations (id) ON DELETE CASCADE,
    CONSTRAINT fk_alerts_owner FOREIGN KEY (owner_id) REFERENCES users (id) ON DELETE CASCADE
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`
];

/**
 * Production MySQL / MariaDB Repository Adapter using `mysql2/promise`.
 */
export class MysqlDatabaseAdapter implements IDatabaseAdapter {
  readonly driverName = 'mysql';
  private readonly pool: Pool;

  constructor(env: AppEnv) {
    const sslOption = env.DB_SSL ? { rejectUnauthorized: false } : undefined;
    if (env.DB_HOST && env.DB_USER && env.DB_NAME) {
      const opts: PoolOptions = {
        host: env.DB_HOST,
        port: env.DB_PORT,
        user: env.DB_USER,
        password: env.DB_PASSWORD,
        database: env.DB_NAME,
        connectionLimit: 10,
        connectTimeout: 10_000,
        charset: 'utf8mb4',
        ...(sslOption ? { ssl: sslOption } : {})
      };
      this.pool = mysql.createPool(opts);
    } else if (env.DATABASE_URL) {
      this.pool = mysql.createPool({
        uri: env.DATABASE_URL,
        connectionLimit: 10,
        connectTimeout: 10_000,
        ...(sslOption ? { ssl: sslOption } : {})
      });
    } else {
      throw new Error(
        'DB_DRIVER=mysql requires either DB_HOST + DB_USER + DB_PASSWORD + DB_NAME or DATABASE_URL.'
      );
    }
  }

  async init(): Promise<void> {
    for (const ddl of SCHEMA_STATEMENTS) {
      await this.pool.execute(ddl);
    }

    const [rows] = await this.pool.query<RowDataPacket[]>(
      'SELECT COUNT(*) AS cnt FROM users'
    );
    const count = Number(rows[0]?.cnt ?? 0);
    if (count === 0) {
      await this.seedInitialData();
    }
  }

  private async seedInitialData(): Promise<void> {
    const seed = buildDemoSeedData();
    for (const u of seed.users) await this.users.create(u);
    for (const l of seed.locations) await this.locations.create(l);
    for (const s of seed.stations) await this.stations.create(s);
    for (const pt of seed.telemetryPoints) await this.telemetry.append(pt);
    for (const al of seed.alerts) await this.alerts.create(al);
  }

  async close(): Promise<void> {
    await this.pool.end();
  }

  async healthCheck(): Promise<{ ok: boolean; driver: string; details?: string }> {
    try {
      await this.pool.query('SELECT 1');
      const [uRows] = await this.pool.query<RowDataPacket[]>('SELECT COUNT(*) AS c FROM users');
      const [sRows] = await this.pool.query<RowDataPacket[]>('SELECT COUNT(*) AS c FROM stations');
      const [aRows] = await this.pool.query<RowDataPacket[]>('SELECT COUNT(*) AS c FROM alert_events');
      return {
        ok: true,
        driver: this.driverName,
        details: `users=${uRows[0]?.c ?? 0}, stations=${sRows[0]?.c ?? 0}, alerts=${aRows[0]?.c ?? 0}`
      };
    } catch (err) {
      return {
        ok: false,
        driver: this.driverName,
        details: err instanceof Error ? err.message : String(err)
      };
    }
  }

  users: IUserRepository = {
    findById: async (id) => {
      const [rows] = await this.pool.execute<RowDataPacket[]>(
        'SELECT * FROM users WHERE id = ? LIMIT 1',
        [id]
      );
      return rows[0] ? mapUserRow(rows[0]) : null;
    },
    findByEmail: async (email) => {
      const [rows] = await this.pool.execute<RowDataPacket[]>(
        'SELECT * FROM users WHERE LOWER(email) = LOWER(?) LIMIT 1',
        [email.trim()]
      );
      return rows[0] ? mapUserRow(rows[0]) : null;
    },
    listAll: async () => {
      const [rows] = await this.pool.query<RowDataPacket[]>(
        'SELECT * FROM users ORDER BY created_at ASC'
      );
      return rows.map(mapUserRow);
    },
    create: async (user) => {
      await this.pool.execute(
        `INSERT INTO users (id, email, full_name, role, password_hash, is_active, preferred_lang, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          user.id,
          user.email,
          user.fullName,
          user.role,
          user.passwordHash,
          user.isActive ? 1 : 0,
          user.preferredLang,
          user.createdAt,
          user.updatedAt
        ]
      );
      return user;
    },
    update: async (id, patch) => {
      const existing = await this.users.findById(id);
      if (!existing) return null;
      const merged: User = { ...existing, ...patch, id };
      await this.pool.execute(
        `UPDATE users SET email = ?, full_name = ?, role = ?, password_hash = ?, is_active = ?, preferred_lang = ?, updated_at = ?
         WHERE id = ?`,
        [
          merged.email,
          merged.fullName,
          merged.role,
          merged.passwordHash,
          merged.isActive ? 1 : 0,
          merged.preferredLang,
          merged.updatedAt,
          id
        ]
      );
      return merged;
    },
    delete: async (id) => {
      const [res] = await this.pool.execute('DELETE FROM users WHERE id = ?', [id]);
      return (res as { affectedRows?: number }).affectedRows ? true : false;
    }
  };

  sessions: ISessionRepository = {
    create: async (session) => {
      await this.pool.execute(
        `INSERT INTO sessions (id, user_id, refresh_token_hash, expires_at, revoked_at, user_agent, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          session.id,
          session.userId,
          session.refreshTokenHash,
          session.expiresAt,
          session.revokedAt,
          session.userAgent,
          session.createdAt
        ]
      );
      return session;
    },
    findById: async (id) => {
      const [rows] = await this.pool.execute<RowDataPacket[]>(
        'SELECT * FROM sessions WHERE id = ? LIMIT 1',
        [id]
      );
      return rows[0] ? mapSessionRow(rows[0]) : null;
    },
    revoke: async (id, revokedAt) => {
      await this.pool.execute('UPDATE sessions SET revoked_at = ? WHERE id = ?', [
        revokedAt,
        id
      ]);
    },
    revokeAllForUser: async (userId, revokedAt) => {
      await this.pool.execute(
        'UPDATE sessions SET revoked_at = ? WHERE user_id = ? AND revoked_at IS NULL',
        [revokedAt, userId]
      );
    }
  };

  locations: ILocationRepository = {
    findById: async (id) => {
      const [rows] = await this.pool.execute<RowDataPacket[]>(
        'SELECT * FROM locations WHERE id = ? LIMIT 1',
        [id]
      );
      return rows[0] ? mapLocationRow(rows[0]) : null;
    },
    listByOwner: async (ownerId) => {
      const [rows] = await this.pool.execute<RowDataPacket[]>(
        'SELECT * FROM locations WHERE owner_id = ? ORDER BY created_at ASC',
        [ownerId]
      );
      return rows.map(mapLocationRow);
    },
    listAll: async () => {
      const [rows] = await this.pool.query<RowDataPacket[]>(
        'SELECT * FROM locations ORDER BY created_at ASC'
      );
      return rows.map(mapLocationRow);
    },
    create: async (location) => {
      await this.pool.execute(
        `INSERT INTO locations (id, owner_id, name, tag, address, lat, lng, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          location.id,
          location.ownerId,
          location.name,
          location.tag,
          location.address,
          location.lat,
          location.lng,
          location.createdAt,
          location.updatedAt
        ]
      );
      return location;
    },
    update: async (id, patch) => {
      const existing = await this.locations.findById(id);
      if (!existing) return null;
      const merged: Location = { ...existing, ...patch, id };
      await this.pool.execute(
        `UPDATE locations SET name = ?, tag = ?, address = ?, lat = ?, lng = ?, updated_at = ? WHERE id = ?`,
        [
          merged.name,
          merged.tag,
          merged.address,
          merged.lat,
          merged.lng,
          merged.updatedAt,
          id
        ]
      );
      return merged;
    },
    delete: async (id) => {
      const [res] = await this.pool.execute('DELETE FROM locations WHERE id = ?', [id]);
      return (res as { affectedRows?: number }).affectedRows ? true : false;
    }
  };

  stations: IStationRepository = {
    findById: async (id) => {
      const [rows] = await this.pool.execute<RowDataPacket[]>(
        'SELECT * FROM stations WHERE id = ? LIMIT 1',
        [id]
      );
      return rows[0] ? mapStationRow(rows[0]) : null;
    },
    findBySerial: async (serialNumber) => {
      const [rows] = await this.pool.execute<RowDataPacket[]>(
        'SELECT * FROM stations WHERE LOWER(serial_number) = LOWER(?) LIMIT 1',
        [serialNumber.trim()]
      );
      return rows[0] ? mapStationRow(rows[0]) : null;
    },
    findByDeviceApiKey: async (deviceApiKey) => {
      const [rows] = await this.pool.execute<RowDataPacket[]>(
        'SELECT * FROM stations WHERE device_api_key = ? LIMIT 1',
        [deviceApiKey]
      );
      return rows[0] ? mapStationRow(rows[0]) : null;
    },
    list: async (filter?: StationFilter) => {
      const conditions: string[] = [];
      const params: Array<string | number | boolean | null> = [];
      if (filter?.ownerId) {
        conditions.push('owner_id = ?');
        params.push(filter.ownerId);
      }
      if (filter?.locationId) {
        conditions.push('location_id = ?');
        params.push(filter.locationId);
      }
      if (filter?.assetType) {
        conditions.push('asset_type = ?');
        params.push(filter.assetType);
      }
      const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
      const [rows] = await this.pool.execute<RowDataPacket[]>(
        `SELECT * FROM stations ${where} ORDER BY created_at ASC`,
        params
      );
      return rows.map(mapStationRow);
    },
    create: async (station) => {
      await this.pool.execute(
        `INSERT INTO stations (
           id, owner_id, location_id, serial_number, name, asset_type, model, address, location_tag,
           device_api_key, connection_status, security_state, last_heartbeat_at, firmware_version,
           metadata, latest_metrics, latest_security, created_at, updated_at
         ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          station.id,
          station.ownerId,
          station.locationId,
          station.serialNumber,
          station.name,
          station.assetType,
          station.model,
          station.address,
          station.locationTag,
          station.deviceApiKey,
          station.connectionStatus,
          station.securityState,
          station.lastHeartbeatAt,
          station.firmwareVersion,
          JSON.stringify(station.metadata),
          JSON.stringify(station.latestMetrics),
          JSON.stringify(station.latestSecurity),
          station.createdAt,
          station.updatedAt
        ]
      );
      return station;
    },
    update: async (id, patch) => {
      const existing = await this.stations.findById(id);
      if (!existing) return null;
      const merged: Station = { ...existing, ...patch, id };
      await this.pool.execute(
        `UPDATE stations SET
           owner_id = ?, location_id = ?, name = ?, asset_type = ?, model = ?, address = ?, location_tag = ?,
           connection_status = ?, security_state = ?, last_heartbeat_at = ?, firmware_version = ?,
           metadata = ?, latest_metrics = ?, latest_security = ?, updated_at = ?
         WHERE id = ?`,
        [
          merged.ownerId,
          merged.locationId,
          merged.name,
          merged.assetType,
          merged.model,
          merged.address,
          merged.locationTag,
          merged.connectionStatus,
          merged.securityState,
          merged.lastHeartbeatAt,
          merged.firmwareVersion,
          JSON.stringify(merged.metadata),
          JSON.stringify(merged.latestMetrics),
          JSON.stringify(merged.latestSecurity),
          merged.updatedAt,
          id
        ]
      );
      return merged;
    },
    delete: async (id) => {
      const [res] = await this.pool.execute('DELETE FROM stations WHERE id = ?', [id]);
      return (res as { affectedRows?: number }).affectedRows ? true : false;
    }
  };

  telemetry: ITelemetryRepository = {
    append: async (point) => {
      await this.pool.execute(
        `INSERT INTO telemetry_points (id, station_id, asset_type, recorded_at, power_kw, metrics, security)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          point.id,
          point.stationId,
          point.assetType,
          point.recordedAt,
          point.powerKw,
          JSON.stringify(point.metrics),
          JSON.stringify(point.security)
        ]
      );
      return point;
    },
    listByStation: async (stationId, limit = 40) => {
      const safeLimit = Math.max(1, Math.min(200, Math.floor(limit)));
      const [rows] = await this.pool.query<RowDataPacket[]>(
        `SELECT * FROM telemetry_points WHERE station_id = ? ORDER BY recorded_at DESC LIMIT ${safeLimit}`,
        [stationId]
      );
      return rows.map(mapTelemetryRow);
    }
  };

  alerts: IAlertRepository = {
    findById: async (id) => {
      const [rows] = await this.pool.execute<RowDataPacket[]>(
        'SELECT * FROM alert_events WHERE id = ? LIMIT 1',
        [id]
      );
      return rows[0] ? mapAlertRow(rows[0]) : null;
    },
    list: async (filter?: AlertFilter) => {
      const conditions: string[] = [];
      const params: Array<string | number | boolean | null> = [];
      if (filter?.ownerId) {
        conditions.push('owner_id = ?');
        params.push(filter.ownerId);
      }
      if (filter?.stationId) {
        conditions.push('station_id = ?');
        params.push(filter.stationId);
      }
      if (filter?.status) {
        conditions.push('status = ?');
        params.push(filter.status);
      }
      if (filter?.severity) {
        conditions.push('severity = ?');
        params.push(filter.severity);
      }
      const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
      const safeLimit = Math.max(1, Math.min(200, Math.floor(filter?.limit ?? 100)));
      const [rows] = await this.pool.query<RowDataPacket[]>(
        `SELECT * FROM alert_events ${where} ORDER BY created_at DESC LIMIT ${safeLimit}`,
        params
      );
      return rows.map(mapAlertRow);
    },
    create: async (alert) => {
      await this.pool.execute(
        `INSERT INTO alert_events (
           id, station_id, owner_id, severity, status, trigger_code, title, message,
           signature_snapshot, acknowledged_by, acknowledged_at, resolved_by, resolved_at, created_at
         ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          alert.id,
          alert.stationId,
          alert.ownerId,
          alert.severity,
          alert.status,
          alert.triggerCode,
          alert.title,
          alert.message,
          JSON.stringify(alert.signatureSnapshot),
          alert.acknowledgedBy,
          alert.acknowledgedAt,
          alert.resolvedBy,
          alert.resolvedAt,
          alert.createdAt
        ]
      );
      return alert;
    },
    update: async (id, patch) => {
      const existing = await this.alerts.findById(id);
      if (!existing) return null;
      const merged: AlertEvent = { ...existing, ...patch, id };
      await this.pool.execute(
        `UPDATE alert_events SET status = ?, acknowledged_by = ?, acknowledged_at = ?, resolved_by = ?, resolved_at = ?
         WHERE id = ?`,
        [
          merged.status,
          merged.acknowledgedBy,
          merged.acknowledgedAt,
          merged.resolvedBy,
          merged.resolvedAt,
          id
        ]
      );
      return merged;
    }
  };
}
