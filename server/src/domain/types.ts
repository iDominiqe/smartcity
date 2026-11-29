export type UserRole = 'ADMIN' | 'USER';

export type SupportedLang = 'en' | 'ro' | 'fr' | 'ru' | 'bg';

export type AssetType =
  | 'EV_CHARGER_ALARM'
  | 'SOLAR_PV'
  | 'SMART_PARKING'
  | 'WIND_TURBINE'
  | 'HVAC_AC';

export type ConnectionStatus = 'ONLINE' | 'OFFLINE';

export type SecurityState = 'NORMAL' | 'WARNING' | 'ALARM';

export type AlertSeverity = 'INFO' | 'WARNING' | 'ALARM';

export type AlertStatus = 'OPEN' | 'ACKNOWLEDGED' | 'RESOLVED';

export type NetworkType = '4G_LTE' | 'WIFI' | 'ETHERNET' | 'LORA';

export interface User {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  passwordHash: string;
  isActive: boolean;
  preferredLang: SupportedLang;
  createdAt: string;
  updatedAt: string;
}

export type PublicUser = Omit<User, 'passwordHash'>;

export interface Session {
  id: string;
  userId: string;
  refreshTokenHash: string;
  expiresAt: string;
  revokedAt: string | null;
  userAgent: string | null;
  createdAt: string;
}

export interface Location {
  id: string;
  ownerId: string;
  name: string;
  tag: string;
  address: string;
  lat: number | null;
  lng: number | null;
  createdAt: string;
  updatedAt: string;
}

export interface SecurityChannels {
  acousticHfDb: number;
  grinderMatchScore: number;
  acousticSpectrum: number[];
  vibrationG: number;
  tiltDeg: number;
  hydraulicShock: boolean;
  cableLoopClosed: boolean;
  cableResistanceOhm: number;
  doorTamperOpen: boolean;
  batterySocPct: number;
  supplyVoltageV: number;
  rssiDbm: number;
  networkType: NetworkType;
}

export interface AssetMetrics {
  powerKw: number;
  voltageV?: number;
  currentA?: number;
  energyTodayKwh?: number;
  temperatureC?: number;
  socPct?: number;
  chargingActive?: boolean;
  [key: string]: number | string | boolean | undefined;
}

export interface Station {
  id: string;
  ownerId: string;
  locationId: string | null;
  serialNumber: string;
  name: string;
  assetType: AssetType;
  model: string;
  address: string;
  locationTag: string;
  deviceApiKey: string;
  connectionStatus: ConnectionStatus;
  securityState: SecurityState;
  lastHeartbeatAt: string | null;
  firmwareVersion: string;
  metadata: Record<string, unknown>;
  latestMetrics: AssetMetrics;
  latestSecurity: SecurityChannels;
  createdAt: string;
  updatedAt: string;
}

export type PublicStation = Omit<Station, 'deviceApiKey'> & {
  deviceApiKeyPreview?: string;
  deviceApiKey?: string;
};

export interface TelemetryPoint {
  id: string;
  stationId: string;
  assetType: AssetType;
  recordedAt: string;
  powerKw: number;
  metrics: AssetMetrics;
  security: SecurityChannels;
}

export interface AlertEvent {
  id: string;
  stationId: string;
  ownerId: string;
  severity: AlertSeverity;
  status: AlertStatus;
  triggerCode: string;
  title: string;
  message: string;
  signatureSnapshot: Partial<SecurityChannels>;
  acknowledgedBy: string | null;
  acknowledgedAt: string | null;
  resolvedBy: string | null;
  resolvedAt: string | null;
  createdAt: string;
}

export interface AccessTokenPayload {
  sub: string;
  email: string;
  role: UserRole;
  type: 'access';
  iat: number;
  exp: number;
}

export interface RefreshTokenPayload {
  sub: string;
  sid: string;
  type: 'refresh';
  iat: number;
  exp: number;
}
