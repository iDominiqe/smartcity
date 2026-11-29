import type { AppEnv } from '../config/env.js';
import { DEFAULT_SECURITY_CHANNELS } from '../domain/telemetry-analyzer.js';
import type {
  AssetType,
  ConnectionStatus,
  Location,
  PublicStation,
  Station,
  UserRole
} from '../domain/types.js';
import type { IDatabaseAdapter } from '../repositories/interfaces.js';
import { generateDeviceApiKey, generateId } from '../utils/crypto.js';
import { AppError } from '../utils/errors.js';

export interface ActorContext {
  userId: string;
  role: UserRole;
}

export interface CreateLocationInput {
  ownerId?: string;
  name: string;
  tag: string;
  address: string;
  lat?: number | null;
  lng?: number | null;
}

export interface CreateStationInput {
  ownerId?: string;
  locationId?: string | null;
  serialNumber: string;
  name: string;
  assetType: AssetType;
  model?: string;
  address?: string;
  locationTag?: string;
  firmwareVersion?: string;
  metadata?: Record<string, unknown>;
}

export interface UpdateStationInput {
  ownerId?: string;
  locationId?: string | null;
  name?: string;
  assetType?: AssetType;
  model?: string;
  address?: string;
  locationTag?: string;
  firmwareVersion?: string;
  metadata?: Record<string, unknown>;
}

export class StationService {
  constructor(
    private readonly db: IDatabaseAdapter,
    private readonly env: AppEnv
  ) {}

  computeConnectionStatus(station: Station): ConnectionStatus {
    if (!station.lastHeartbeatAt) return 'OFFLINE';
    const elapsedMs = Date.now() - new Date(station.lastHeartbeatAt).getTime();
    return elapsedMs <= this.env.HEARTBEAT_TIMEOUT_SEC * 1000 ? 'ONLINE' : 'OFFLINE';
  }

  toPublicStation(station: Station, includeApiKey = false): PublicStation {
    const computedStatus = this.computeConnectionStatus(station);
    const { deviceApiKey, ...rest } = station;
    const preview =
      deviceApiKey.length > 14
        ? `${deviceApiKey.slice(0, 10)}…${deviceApiKey.slice(-4)}`
        : deviceApiKey;

    return {
      ...rest,
      connectionStatus: computedStatus,
      deviceApiKeyPreview: preview,
      ...(includeApiKey ? { deviceApiKey } : {})
    };
  }

  // ---------------------------------------------------------------------------
  // Locations CRUD
  // ---------------------------------------------------------------------------
  async listLocations(actor: ActorContext, ownerIdFilter?: string): Promise<Location[]> {
    if (actor.role === 'ADMIN') {
      if (ownerIdFilter) return this.db.locations.listByOwner(ownerIdFilter);
      return this.db.locations.listAll();
    }
    return this.db.locations.listByOwner(actor.userId);
  }

  async createLocation(actor: ActorContext, input: CreateLocationInput): Promise<Location> {
    const targetOwnerId =
      actor.role === 'ADMIN' && input.ownerId ? input.ownerId : actor.userId;

    const owner = await this.db.users.findById(targetOwnerId);
    if (!owner) {
      throw new AppError(404, 'OWNER_NOT_FOUND', 'Target owner user does not exist.');
    }

    const now = new Date().toISOString();
    const loc: Location = {
      id: generateId('loc'),
      ownerId: targetOwnerId,
      name: input.name.trim(),
      tag: input.tag.trim(),
      address: input.address.trim(),
      lat: input.lat ?? null,
      lng: input.lng ?? null,
      createdAt: now,
      updatedAt: now
    };
    return this.db.locations.create(loc);
  }

  async updateLocation(
    actor: ActorContext,
    locationId: string,
    patch: Partial<CreateLocationInput>
  ): Promise<Location> {
    const existing = await this.db.locations.findById(locationId);
    if (!existing) {
      throw new AppError(404, 'LOCATION_NOT_FOUND', 'Location not found.');
    }
    if (actor.role !== 'ADMIN' && existing.ownerId !== actor.userId) {
      throw new AppError(403, 'FORBIDDEN', 'You can only modify your own locations.');
    }

    const next: Partial<Location> = {
      updatedAt: new Date().toISOString()
    };
    if (patch.name !== undefined) next.name = patch.name.trim();
    if (patch.tag !== undefined) next.tag = patch.tag.trim();
    if (patch.address !== undefined) next.address = patch.address.trim();
    if (patch.lat !== undefined) next.lat = patch.lat;
    if (patch.lng !== undefined) next.lng = patch.lng;

    const updated = await this.db.locations.update(locationId, next);
    if (!updated) throw new AppError(404, 'LOCATION_NOT_FOUND', 'Location not found.');
    return updated;
  }

  async deleteLocation(actor: ActorContext, locationId: string): Promise<void> {
    const existing = await this.db.locations.findById(locationId);
    if (!existing) {
      throw new AppError(404, 'LOCATION_NOT_FOUND', 'Location not found.');
    }
    if (actor.role !== 'ADMIN' && existing.ownerId !== actor.userId) {
      throw new AppError(403, 'FORBIDDEN', 'You can only delete your own locations.');
    }
    await this.db.locations.delete(locationId);
  }

  // ---------------------------------------------------------------------------
  // Stations / Assets CRUD
  // ---------------------------------------------------------------------------
  async listStations(
    actor: ActorContext,
    filters?: { ownerId?: string; assetType?: AssetType; locationId?: string }
  ): Promise<PublicStation[]> {
    const effectiveOwnerId =
      actor.role === 'ADMIN' ? filters?.ownerId : actor.userId;

    const stations = await this.db.stations.list({
      ownerId: effectiveOwnerId,
      assetType: filters?.assetType,
      locationId: filters?.locationId
    });
    return stations.map((s) => this.toPublicStation(s, true));
  }

  async getStation(actor: ActorContext, stationId: string): Promise<PublicStation> {
    const st = await this.requireAccessibleStation(actor, stationId);
    return this.toPublicStation(st, true);
  }

  async createStation(actor: ActorContext, input: CreateStationInput): Promise<PublicStation> {
    const targetOwnerId =
      actor.role === 'ADMIN' && input.ownerId ? input.ownerId : actor.userId;

    const owner = await this.db.users.findById(targetOwnerId);
    if (!owner) {
      throw new AppError(404, 'OWNER_NOT_FOUND', 'Assigned station owner user does not exist.');
    }

    const dup = await this.db.stations.findBySerial(input.serialNumber);
    if (dup) {
      throw new AppError(
        409,
        'SERIAL_EXISTS',
        `Station serial "${input.serialNumber}" is already registered.`
      );
    }

    let resolvedAddress = (input.address ?? '').trim();
    let resolvedTag = (input.locationTag ?? '').trim();
    if (input.locationId) {
      const loc = await this.db.locations.findById(input.locationId);
      if (!loc) {
        throw new AppError(404, 'LOCATION_NOT_FOUND', 'Referenced location not found.');
      }
      if (actor.role !== 'ADMIN' && loc.ownerId !== actor.userId) {
        throw new AppError(403, 'FORBIDDEN', 'Cannot attach station to another user’s location.');
      }
      if (!resolvedAddress) resolvedAddress = loc.address;
      if (!resolvedTag) resolvedTag = loc.tag;
    }

    const now = new Date().toISOString();
    const station: Station = {
      id: generateId('stn'),
      ownerId: targetOwnerId,
      locationId: input.locationId ?? null,
      serialNumber: input.serialNumber.trim(),
      name: input.name.trim(),
      assetType: input.assetType,
      model: (input.model ?? 'Smart-City-Led Telemetry Node').trim(),
      address: resolvedAddress || 'Unassigned address',
      locationTag: resolvedTag || 'Custom',
      deviceApiKey: generateDeviceApiKey(),
      connectionStatus: 'OFFLINE',
      securityState: 'NORMAL',
      lastHeartbeatAt: null,
      firmwareVersion: (input.firmwareVersion ?? 'ESP32-v1.0.0').trim(),
      metadata: input.metadata ?? {},
      latestMetrics: {
        powerKw: 0,
        voltageV: 0,
        currentA: 0,
        energyTodayKwh: 0
      },
      latestSecurity: { ...DEFAULT_SECURITY_CHANNELS },
      createdAt: now,
      updatedAt: now
    };

    const created = await this.db.stations.create(station);
    return this.toPublicStation(created, true);
  }

  async updateStation(
    actor: ActorContext,
    stationId: string,
    patch: UpdateStationInput
  ): Promise<PublicStation> {
    const existing = await this.requireAccessibleStation(actor, stationId);
    const next: Partial<Station> = {
      updatedAt: new Date().toISOString()
    };

    if (patch.ownerId !== undefined) {
      if (actor.role !== 'ADMIN') {
        throw new AppError(403, 'FORBIDDEN', 'Only ADMIN can reassign station ownership.');
      }
      const newOwner = await this.db.users.findById(patch.ownerId);
      if (!newOwner) {
        throw new AppError(404, 'OWNER_NOT_FOUND', 'New owner user not found.');
      }
      next.ownerId = patch.ownerId;
    }

    if (patch.locationId !== undefined) {
      if (patch.locationId === null) {
        next.locationId = null;
      } else {
        const loc = await this.db.locations.findById(patch.locationId);
        if (!loc) throw new AppError(404, 'LOCATION_NOT_FOUND', 'Location not found.');
        if (actor.role !== 'ADMIN' && loc.ownerId !== actor.userId) {
          throw new AppError(403, 'FORBIDDEN', 'Cannot link to another user’s location.');
        }
        next.locationId = loc.id;
        if (patch.address === undefined) next.address = loc.address;
        if (patch.locationTag === undefined) next.locationTag = loc.tag;
      }
    }

    if (patch.name !== undefined) next.name = patch.name.trim();
    if (patch.assetType !== undefined) next.assetType = patch.assetType;
    if (patch.model !== undefined) next.model = patch.model.trim();
    if (patch.address !== undefined) next.address = patch.address.trim();
    if (patch.locationTag !== undefined) next.locationTag = patch.locationTag.trim();
    if (patch.firmwareVersion !== undefined) next.firmwareVersion = patch.firmwareVersion.trim();
    if (patch.metadata !== undefined) next.metadata = patch.metadata;

    const updated = await this.db.stations.update(existing.id, next);
    if (!updated) throw new AppError(404, 'STATION_NOT_FOUND', 'Station not found.');
    return this.toPublicStation(updated, true);
  }

  async deleteStation(actor: ActorContext, stationId: string): Promise<void> {
    const existing = await this.requireAccessibleStation(actor, stationId);
    await this.db.stations.delete(existing.id);
  }

  async requireAccessibleStation(actor: ActorContext, stationId: string): Promise<Station> {
    const st = await this.db.stations.findById(stationId);
    if (!st) {
      throw new AppError(404, 'STATION_NOT_FOUND', 'Station not found.');
    }
    if (actor.role !== 'ADMIN' && st.ownerId !== actor.userId) {
      throw new AppError(403, 'FORBIDDEN', 'You do not have access to this station.');
    }
    return st;
  }
}
