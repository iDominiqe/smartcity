import type {
  AlertEvent,
  AlertSeverity,
  AlertStatus,
  AssetType,
  Location,
  Session,
  Station,
  TelemetryPoint,
  User
} from '../domain/types.js';

export interface IUserRepository {
  findById(id: string): Promise<User | null>;
  findByEmail(email: string): Promise<User | null>;
  listAll(): Promise<User[]>;
  create(user: User): Promise<User>;
  update(id: string, patch: Partial<User>): Promise<User | null>;
  delete(id: string): Promise<boolean>;
}

export interface ISessionRepository {
  create(session: Session): Promise<Session>;
  findById(id: string): Promise<Session | null>;
  revoke(id: string, revokedAt: string): Promise<void>;
  revokeAllForUser(userId: string, revokedAt: string): Promise<void>;
}

export interface ILocationRepository {
  findById(id: string): Promise<Location | null>;
  listByOwner(ownerId: string): Promise<Location[]>;
  listAll(): Promise<Location[]>;
  create(location: Location): Promise<Location>;
  update(id: string, patch: Partial<Location>): Promise<Location | null>;
  delete(id: string): Promise<boolean>;
}

export interface StationFilter {
  ownerId?: string;
  locationId?: string;
  assetType?: AssetType;
}

export interface IStationRepository {
  findById(id: string): Promise<Station | null>;
  findBySerial(serialNumber: string): Promise<Station | null>;
  findByDeviceApiKey(deviceApiKey: string): Promise<Station | null>;
  list(filter?: StationFilter): Promise<Station[]>;
  create(station: Station): Promise<Station>;
  update(id: string, patch: Partial<Station>): Promise<Station | null>;
  delete(id: string): Promise<boolean>;
}

export interface ITelemetryRepository {
  append(point: TelemetryPoint): Promise<TelemetryPoint>;
  listByStation(stationId: string, limit?: number): Promise<TelemetryPoint[]>;
}

export interface AlertFilter {
  ownerId?: string;
  stationId?: string;
  status?: AlertStatus;
  severity?: AlertSeverity;
  limit?: number;
}

export interface IAlertRepository {
  findById(id: string): Promise<AlertEvent | null>;
  list(filter?: AlertFilter): Promise<AlertEvent[]>;
  create(alert: AlertEvent): Promise<AlertEvent>;
  update(id: string, patch: Partial<AlertEvent>): Promise<AlertEvent | null>;
}

export interface IDatabaseAdapter {
  readonly driverName: string;
  init(): Promise<void>;
  close(): Promise<void>;
  healthCheck(): Promise<{ ok: boolean; driver: string; details?: string }>;
  users: IUserRepository;
  sessions: ISessionRepository;
  locations: ILocationRepository;
  stations: IStationRepository;
  telemetry: ITelemetryRepository;
  alerts: IAlertRepository;
}
