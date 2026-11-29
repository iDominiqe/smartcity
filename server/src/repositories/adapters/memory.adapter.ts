import type {
  AlertEvent,
  Location,
  Session,
  Station,
  TelemetryPoint,
  User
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

function clone<T>(obj: T): T {
  return structuredClone(obj);
}

/**
 * Zero-dependency in-memory adapter pre-seeded with realistic Smart-City-Led demo data.
 * Allows instant launch and end-to-end testing before wiring a production SQL/NoSQL database.
 */
export class MemoryDatabaseAdapter implements IDatabaseAdapter {
  readonly driverName = 'memory';

  private usersMap = new Map<string, User>();
  private sessionsMap = new Map<string, Session>();
  private locationsMap = new Map<string, Location>();
  private stationsMap = new Map<string, Station>();
  private telemetryByStation = new Map<string, TelemetryPoint[]>();
  private alertsMap = new Map<string, AlertEvent>();

  async init(): Promise<void> {
    if (this.usersMap.size > 0) return;
    this.seed();
  }

  async close(): Promise<void> {
    // Nothing to close for in-memory maps
  }

  async healthCheck(): Promise<{ ok: boolean; driver: string; details?: string }> {
    return {
      ok: true,
      driver: this.driverName,
      details: `users=${this.usersMap.size}, stations=${this.stationsMap.size}, alerts=${this.alertsMap.size}`
    };
  }

  users: IUserRepository = {
    findById: async (id) => {
      const u = this.usersMap.get(id);
      return u ? clone(u) : null;
    },
    findByEmail: async (email) => {
      const normalized = email.trim().toLowerCase();
      for (const u of this.usersMap.values()) {
        if (u.email.toLowerCase() === normalized) return clone(u);
      }
      return null;
    },
    listAll: async () =>
      Array.from(this.usersMap.values())
        .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
        .map(clone),
    create: async (user) => {
      this.usersMap.set(user.id, clone(user));
      return clone(user);
    },
    update: async (id, patch) => {
      const existing = this.usersMap.get(id);
      if (!existing) return null;
      const updated: User = { ...existing, ...patch, id };
      this.usersMap.set(id, clone(updated));
      return clone(updated);
    },
    delete: async (id) => this.usersMap.delete(id)
  };

  sessions: ISessionRepository = {
    create: async (session) => {
      this.sessionsMap.set(session.id, clone(session));
      return clone(session);
    },
    findById: async (id) => {
      const s = this.sessionsMap.get(id);
      return s ? clone(s) : null;
    },
    revoke: async (id, revokedAt) => {
      const s = this.sessionsMap.get(id);
      if (s) {
        s.revokedAt = revokedAt;
      }
    },
    revokeAllForUser: async (userId, revokedAt) => {
      for (const s of this.sessionsMap.values()) {
        if (s.userId === userId && !s.revokedAt) {
          s.revokedAt = revokedAt;
        }
      }
    }
  };

  locations: ILocationRepository = {
    findById: async (id) => {
      const loc = this.locationsMap.get(id);
      return loc ? clone(loc) : null;
    },
    listByOwner: async (ownerId) =>
      Array.from(this.locationsMap.values())
        .filter((l) => l.ownerId === ownerId)
        .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
        .map(clone),
    listAll: async () =>
      Array.from(this.locationsMap.values())
        .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
        .map(clone),
    create: async (location) => {
      this.locationsMap.set(location.id, clone(location));
      return clone(location);
    },
    update: async (id, patch) => {
      const existing = this.locationsMap.get(id);
      if (!existing) return null;
      const updated: Location = { ...existing, ...patch, id };
      this.locationsMap.set(id, clone(updated));
      return clone(updated);
    },
    delete: async (id) => this.locationsMap.delete(id)
  };

  stations: IStationRepository = {
    findById: async (id) => {
      const st = this.stationsMap.get(id);
      return st ? clone(st) : null;
    },
    findBySerial: async (serialNumber) => {
      const norm = serialNumber.trim().toLowerCase();
      for (const st of this.stationsMap.values()) {
        if (st.serialNumber.toLowerCase() === norm) return clone(st);
      }
      return null;
    },
    findByDeviceApiKey: async (deviceApiKey) => {
      for (const st of this.stationsMap.values()) {
        if (st.deviceApiKey === deviceApiKey) return clone(st);
      }
      return null;
    },
    list: async (filter?: StationFilter) =>
      Array.from(this.stationsMap.values())
        .filter((st) => {
          if (filter?.ownerId && st.ownerId !== filter.ownerId) return false;
          if (filter?.locationId && st.locationId !== filter.locationId) return false;
          if (filter?.assetType && st.assetType !== filter.assetType) return false;
          return true;
        })
        .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
        .map(clone),
    create: async (station) => {
      this.stationsMap.set(station.id, clone(station));
      return clone(station);
    },
    update: async (id, patch) => {
      const existing = this.stationsMap.get(id);
      if (!existing) return null;
      const updated: Station = { ...existing, ...patch, id };
      this.stationsMap.set(id, clone(updated));
      return clone(updated);
    },
    delete: async (id) => {
      this.telemetryByStation.delete(id);
      return this.stationsMap.delete(id);
    }
  };

  telemetry: ITelemetryRepository = {
    append: async (point) => {
      const list = this.telemetryByStation.get(point.stationId) ?? [];
      list.push(clone(point));
      if (list.length > 300) {
        list.splice(0, list.length - 300);
      }
      this.telemetryByStation.set(point.stationId, list);
      return clone(point);
    },
    listByStation: async (stationId, limit = 40) => {
      const list = this.telemetryByStation.get(stationId) ?? [];
      return list.slice(-limit).reverse().map(clone);
    }
  };

  alerts: IAlertRepository = {
    findById: async (id) => {
      const al = this.alertsMap.get(id);
      return al ? clone(al) : null;
    },
    list: async (filter?: AlertFilter) => {
      const rows = Array.from(this.alertsMap.values())
        .filter((al) => {
          if (filter?.ownerId && al.ownerId !== filter.ownerId) return false;
          if (filter?.stationId && al.stationId !== filter.stationId) return false;
          if (filter?.status && al.status !== filter.status) return false;
          if (filter?.severity && al.severity !== filter.severity) return false;
          return true;
        })
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      const limit = filter?.limit ?? 100;
      return rows.slice(0, limit).map(clone);
    },
    create: async (alert) => {
      this.alertsMap.set(alert.id, clone(alert));
      return clone(alert);
    },
    update: async (id, patch) => {
      const existing = this.alertsMap.get(id);
      if (!existing) return null;
      const updated: AlertEvent = { ...existing, ...patch, id };
      this.alertsMap.set(id, clone(updated));
      return clone(updated);
    }
  };

  private seed(): void {
    const seed = buildDemoSeedData();
    seed.users.forEach((u) => this.usersMap.set(u.id, u));
    seed.locations.forEach((l) => this.locationsMap.set(l.id, l));
    seed.stations.forEach((s) => this.stationsMap.set(s.id, s));
    seed.telemetryPoints.forEach((pt) => {
      const list = this.telemetryByStation.get(pt.stationId) ?? [];
      list.push(pt);
      this.telemetryByStation.set(pt.stationId, list);
    });
    seed.alerts.forEach((a) => this.alertsMap.set(a.id, a));
  }
}
