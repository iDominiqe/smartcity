# Smart-City-Led.com — Ecosystem Control Platform Architecture

A modular, database-agnostic full-stack platform for managing EV charging stations with anti-theft telemetry, solar microgrids, smart parking canopies, wind turbines, and HVAC assets — styled to match `smart-city-led.com` and ready for PWA / Capacitor mobile packaging.

---

## 1. Repository & Folder Structure

```text
smartcity/
├── index.html                          # Existing 3D Smart City Showcase (with ⚡ Portal header link)
├── css/                                # Existing 3D showcase styles
├── js/                                 # Existing 3D Three.js showcase & studios
├── safecharge-x1/                      # Direct 3D SafeCharge X1 studio redirect
│
├── portal/                             # Standalone Control Portal (Static PWA / Capacitor WebDir)
│   ├── index.html                      # SPA entry point
│   ├── manifest.json                   # PWA manifest
│   ├── sw.js                           # Service Worker (caches shell, bypasses /api & /ws)
│   ├── capacitor.config.json           # Capacitor wrapper config (com.smartcityled.portal)
│   ├── css/portal.css                  # Dark/Light responsive UI + mobile bottom nav
│   └── js/
│       ├── i18n.js                     # 5-language dictionary (EN, RO, FR, RU, BG)
│       ├── api-client.js               # JWT + refresh retry + WebSocket/SSE/polling client
│       ├── ui-components.js            # KPI, Station cards, 8-band Acoustic Spectrum, Alerts UI
│       └── app.js                      # Auth, Dashboard, Inspector, Locations, Alerts, Admin Users
│
├── server/                             # Modular Backend API & Real-Time Server (Node.js + TS + Fastify)
│   ├── .env.example                    # Environment configuration template
│   ├── package.json
│   ├── tsconfig.json
│   └── src/
│       ├── config/env.ts               # Zod-validated .env config
│       ├── utils/
│       │   ├── crypto.ts               # scrypt password hashing + HS256 JWT + device key gen
│       │   └── errors.ts               # Typed AppError
│       ├── domain/
│       │   ├── types.ts                # User, Session, Location, Station/Asset, TelemetryPoint, AlertEvent
│       │   └── telemetry-analyzer.ts   # Acoustic/vibration/cable-loop/door anti-theft classifier
│       ├── repositories/
│       │   ├── interfaces.ts           # IDatabaseAdapter & Repository contracts
│       │   ├── factory.ts              # Adapter switcher by DB_DRIVER
│       │   └── adapters/
│       │       ├── memory.adapter.ts   # Seeded zero-config in-memory adapter
│       │       └── sql-adapter.stub.ts # Blueprint adapter for postgres/mysql/sqlite/supabase/d1
│       ├── services/
│       │   ├── auth.service.ts         # Login, Refresh Rotation, Logout
│       │   ├── user.service.ts         # Admin User & RBAC management
│       │   ├── station.service.ts      # Locations & Stations CRUD + ownership scoping
│       │   ├── telemetry.service.ts    # Ingest pipeline, Alert lifecycle, Offline Watchdog
│       │   └── realtime.service.ts     # Scoped WebSocket + SSE broadcaster
│       ├── middleware/
│       │   └── auth.middleware.ts      # requireAuth, requireRole('ADMIN'), requireDeviceKey
│       ├── routes/
│       │   ├── auth.routes.ts
│       │   ├── users.routes.ts
│       │   ├── locations.routes.ts
│       │   ├── stations.routes.ts
│       │   ├── alerts.routes.ts
│       │   ├── ingest.routes.ts
│       │   └── realtime.routes.ts
│       ├── app.ts                      # Fastify wiring & watchdog timer
│       └── index.ts                    # Process entrypoint & graceful shutdown
│
└── docs/
    └── PLATFORM-ARCHITECTURE.md        # This specification
```

---

## 2. Dialect-Agnostic Entity-Relationship (ER) Schema

Designed so it maps cleanly to **PostgreSQL**, **MySQL**, **SQLite / Cloudflare D1**, or **Supabase** without changing domain or service code.

### `users`
| Column | Logical Type | Constraints / Notes |
|---|---|---|
| `id` | `STRING(32)` | Primary Key (`usr_...`) |
| `email` | `STRING(255)` | Unique, Not Null, lowercased |
| `full_name` | `STRING(120)` | Not Null |
| `role` | `ENUM('ADMIN','USER')` | Not Null, default `'USER'` |
| `password_hash` | `STRING(255)` | `scrypt` salt:hash |
| `is_active` | `BOOLEAN` | Not Null, default `true` |
| `preferred_lang` | `ENUM('en','ro','fr','ru','bg')` | Default `'en'` |
| `created_at` | `TIMESTAMP` | Not Null |
| `updated_at` | `TIMESTAMP` | Not Null |

### `sessions`
| Column | Logical Type | Constraints / Notes |
|---|---|---|
| `id` | `STRING(32)` | Primary Key (`ses_...`) |
| `user_id` | `STRING(32)` | FK → `users.id` (ON DELETE CASCADE), Indexed |
| `refresh_token_hash` | `STRING(64)` | SHA-256 hex digest |
| `expires_at` | `TIMESTAMP` | Not Null |
| `revoked_at` | `TIMESTAMP` | Nullable |
| `user_agent` | `STRING(255)` | Nullable |
| `created_at` | `TIMESTAMP` | Not Null |

### `locations`
| Column | Logical Type | Constraints / Notes |
|---|---|---|
| `id` | `STRING(32)` | Primary Key (`loc_...`) |
| `owner_id` | `STRING(32)` | FK → `users.id` (ON DELETE CASCADE), Indexed |
| `name` | `STRING(120)` | e.g., `Home Villa`, `Plovdiv Hub` |
| `tag` | `STRING(40)` | e.g., `Home`, `Work`, `Parking`, `Resort` |
| `address` | `STRING(240)` | Physical street address |
| `lat` / `lng` | `DECIMAL(9,6)` | Nullable coordinates |
| `created_at` / `updated_at` | `TIMESTAMP` | Not Null |

### `stations` (Extensible `Asset` Entity)
| Column | Logical Type | Constraints / Notes |
|---|---|---|
| `id` | `STRING(32)` | Primary Key (`stn_...`) |
| `owner_id` | `STRING(32)` | FK → `users.id` (ON DELETE CASCADE), Indexed |
| `location_id` | `STRING(32)` | Nullable FK → `locations.id` (ON DELETE SET NULL) |
| `serial_number` | `STRING(80)` | Unique, Not Null |
| `name` | `STRING(140)` | Display name |
| `asset_type` | `ENUM('EV_CHARGER_ALARM','SOLAR_PV','SMART_PARKING','WIND_TURBINE','HVAC_AC')` | Indexed |
| `model` | `STRING(140)` | Hardware model descriptor |
| `address` | `STRING(240)` | Street address |
| `location_tag` | `STRING(40)` | Quick tag |
| `device_api_key` | `STRING(64)` | Unique secret for `X-Device-Key` ingest |
| `connection_status` | `ENUM('ONLINE','OFFLINE')` | Watchdog-maintained |
| `security_state` | `ENUM('NORMAL','WARNING','ALARM')` | Indexed |
| `last_heartbeat_at` | `TIMESTAMP` | Nullable, Indexed |
| `firmware_version` | `STRING(60)` | e.g., `ESP32-S3-v2.4.1` |
| `metadata` | `JSON` | Asset-specific configuration |
| `latest_metrics` | `JSON` | Last known power/voltage/SoC/temp snapshot |
| `latest_security` | `JSON` | Last known acoustic/vibration/loop/RSSI snapshot |
| `created_at` / `updated_at` | `TIMESTAMP` | Not Null |

### `telemetry_points`
| Column | Logical Type | Constraints / Notes |
|---|---|---|
| `id` | `STRING(32)` | Primary Key (`tel_...`) |
| `station_id` | `STRING(32)` | FK → `stations.id` (ON DELETE CASCADE), Composite Index `(station_id, recorded_at DESC)` |
| `asset_type` | `STRING(32)` | Denormalized asset discriminator |
| `recorded_at` | `TIMESTAMP` | Not Null |
| `power_kw` | `FLOAT` | Active power kW |
| `metrics` | `JSON` | Full asset telemetry payload |
| `security` | `JSON` | Full anti-theft sensor signature payload |

### `alert_events`
| Column | Logical Type | Constraints / Notes |
|---|---|---|
| `id` | `STRING(32)` | Primary Key (`alt_...`) |
| `station_id` | `STRING(32)` | FK → `stations.id` (ON DELETE CASCADE), Indexed |
| `owner_id` | `STRING(32)` | FK → `users.id` (ON DELETE CASCADE), Indexed |
| `severity` | `ENUM('INFO','WARNING','ALARM')` | Indexed |
| `status` | `ENUM('OPEN','ACKNOWLEDGED','RESOLVED')` | Indexed |
| `trigger_code` | `STRING(60)` | e.g., `ANGLE_GRINDER_CUTTING`, `CABLE_LOOP_OPEN` |
| `title` / `message` | `STRING` | Human-readable details |
| `signature_snapshot` | `JSON` | Exact sensor values at trigger moment |
| `acknowledged_by` / `acknowledged_at` | `STRING` / `TIMESTAMP` | Nullable |
| `resolved_by` / `resolved_at` | `STRING` / `TIMESTAMP` | Nullable |
| `created_at` | `TIMESTAMP` | Not Null |

---

## 3. REST, WebSocket, SSE & Hardware Ingest API

### System & Auth
- `GET /api/v1/health` — Server, active `DB_DRIVER`, and WebSocket/SSE client counts
- `POST /api/v1/auth/login` — `{ email, password }` → `{ accessToken, refreshToken, expiresInSec, user }`
- `POST /api/v1/auth/refresh` — `{ refreshToken }` → rotates session & issues new token pair
- `POST /api/v1/auth/logout` — `{ refreshToken? }` → revokes session
- `GET /api/v1/auth/me` — Bearer JWT → current user profile

### Admin User Management (`ADMIN` Role Required)
- `GET /api/v1/admin/users` — List all users
- `POST /api/v1/admin/users` — Create user (`email`, `fullName`, `password`, `role`, `preferredLang`)
- `PATCH /api/v1/admin/users/:id` — Update role, active status, name, or password
- `DELETE /api/v1/admin/users/:id` — Delete user and revoke sessions

### Locations & Stations (RBAC Scoped: `USER` owns their own, `ADMIN` sees/assigns all)
- `GET /api/v1/locations` | `POST /api/v1/locations` | `PATCH /api/v1/locations/:id` | `DELETE /api/v1/locations/:id`
- `GET /api/v1/stations` (`?ownerId=&assetType=&locationId=`)
- `GET /api/v1/stations/:id`
- `POST /api/v1/stations` (Admin can specify `ownerId` to bind a charger directly to a user)
- `PATCH /api/v1/stations/:id` (Admin can reassign `ownerId`)
- `DELETE /api/v1/stations/:id`
- `GET /api/v1/stations/:id/telemetry` (`?limit=40`)
- `POST /api/v1/stations/:id/reset-alarm` — Clears open alerts and restores `NORMAL` state
- `POST /api/v1/stations/:id/simulate` — Feeds `NORMAL | WARNING_NOISE | ALARM_DOOR_TAMPER | ALARM_GRINDER_CUT` through the live ingest pipeline

### Security Alerts
- `GET /api/v1/alerts` (`?stationId=&status=&severity=&limit=`)
- `POST /api/v1/alerts/:id/acknowledge`
- `POST /api/v1/alerts/:id/resolve`

### Hardware Ingest (ESP32 / Gateway — `X-Device-Key` Header)
- `POST /api/v1/ingest/heartbeat` — `{ firmwareVersion?, rssiDbm?, supplyVoltageV? }`
- `POST /api/v1/ingest/telemetry` — `{ metrics: { powerKw, voltageV, ... }, security: { acousticHfDb, grinderMatchScore, acousticSpectrum, vibrationG, tiltDeg, hydraulicShock, cableLoopClosed, cableResistanceOhm, doorTamperOpen, batterySocPct, supplyVoltageV, rssiDbm, networkType } }`
- `POST /api/v1/ingest/alert` — `{ severity: 'WARNING' | 'ALARM', triggerCode, title, message, security? }`

### Real-Time Streams
- `GET /ws?token=<accessToken>` — WebSocket pushing `station:status`, `station:telemetry`, `alert:created`, `alert:updated`
- `GET /api/v1/stream?token=<accessToken>` — Server-Sent Events (SSE) fallback

---

## 4. Production Database Handover Checklist

When you are ready to switch from the default `memory` adapter to a production database, send/configure the following in `server/.env`:

1. **`DB_DRIVER`**: Choose one of `postgres` | `mysql` | `sqlite` | `supabase` | `d1`.
2. **`DATABASE_URL`**:
   - **PostgreSQL / Supabase**: `postgresql://USER:PASSWORD@HOST:5432/DB_NAME?sslmode=require`
   - **MySQL**: `mysql://USER:PASSWORD@HOST:3306/DB_NAME`
   - **SQLite**: `file:/var/lib/smartcity/smartcity.db`
   - **Cloudflare D1**: `cloudflare-d1://ACCOUNT_ID/DATABASE_ID` + `DB_API_KEY=<API_TOKEN>`
3. **Production Secrets & Domain**:
   - Generate strong 32+ char random strings for `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET`.
   - Set `CORS_ORIGINS` to your production frontend origin (e.g., `https://smartcity.idominiqe.com,https://smart-city-led.com`).
   - Point `portal/` API URL (stored or configured at login) to your deployed API server (e.g., `https://api.smart-city-led.com`).
