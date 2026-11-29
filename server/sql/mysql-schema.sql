-- Smart-City-Led.com Ecosystem Control Platform
-- MySQL 5.7+ / 8.0+ & MariaDB 10.3+ Compatible Schema

CREATE TABLE IF NOT EXISTS users (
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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS sessions (
  id VARCHAR(32) NOT NULL PRIMARY KEY,
  user_id VARCHAR(32) NOT NULL,
  refresh_token_hash VARCHAR(64) NOT NULL,
  expires_at VARCHAR(40) NOT NULL,
  revoked_at VARCHAR(40) NULL,
  user_agent VARCHAR(255) NULL,
  created_at VARCHAR(40) NOT NULL,
  KEY idx_sessions_user (user_id),
  CONSTRAINT fk_sessions_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS locations (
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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS stations (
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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS telemetry_points (
  id VARCHAR(32) NOT NULL PRIMARY KEY,
  station_id VARCHAR(32) NOT NULL,
  asset_type VARCHAR(32) NOT NULL,
  recorded_at VARCHAR(40) NOT NULL,
  power_kw DOUBLE NOT NULL DEFAULT 0,
  metrics LONGTEXT NOT NULL,
  security LONGTEXT NOT NULL,
  KEY idx_telemetry_station_time (station_id, recorded_at),
  CONSTRAINT fk_telemetry_station FOREIGN KEY (station_id) REFERENCES stations (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS alert_events (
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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
