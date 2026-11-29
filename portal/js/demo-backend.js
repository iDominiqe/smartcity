/**
 * Self-contained in-browser Demo Backend for Smart-City-Led Control Portal.
 * Persists changes in localStorage so GitHub Pages / static deployments work
 * identically to the live Node.js API without requiring an external server.
 */

const DEMO_DB_KEY = 'scl_portal_demo_db_v1';

function createMemoryStorage() {
  const map = new Map();
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: (k) => map.delete(k)
  };
}

const storage =
  typeof globalThis.localStorage !== 'undefined'
    ? globalThis.localStorage
    : createMemoryStorage();

function clone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function makeId(prefix) {
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36).slice(-4)}`;
}

function makeDeviceKey() {
  return `scl_dev_demo_${Math.random().toString(36).slice(2, 14)}`;
}

function buildInitialDemoData() {
  const now = Date.now();
  const iso = (offsetMs = 0) => new Date(now + offsetMs).toISOString();

  const users = [
    {
      id: 'usr_admin_01',
      email: 'admin@smart-city-led.com',
      fullName: 'Dominique Admin (Smart-City-Led)',
      role: 'ADMIN',
      password: 'Admin123!',
      isActive: true,
      preferredLang: 'en',
      createdAt: iso(-86_400_000 * 30),
      updatedAt: iso(-86_400_000 * 5)
    },
    {
      id: 'usr_owner_01',
      email: 'owner@smart-city-led.com',
      fullName: 'Jean-Luc Martin (Station Owner)',
      role: 'USER',
      password: 'User123!',
      isActive: true,
      preferredLang: 'fr',
      createdAt: iso(-86_400_000 * 20),
      updatedAt: iso(-86_400_000 * 2)
    },
    {
      id: 'usr_owner_02',
      email: 'operator@smart-city-led.com',
      fullName: 'Elena Petrova (Plovdiv Hub)',
      role: 'USER',
      password: 'User123!',
      isActive: true,
      preferredLang: 'bg',
      createdAt: iso(-86_400_000 * 12),
      updatedAt: iso(-86_400_000 * 1)
    }
  ];

  const locations = [
    {
      id: 'loc_home_01',
      ownerId: 'usr_owner_01',
      name: 'Home Villa Solar Driveway',
      tag: 'Home',
      address: '14 Rue des Oliviers, 65000 Tarbes, France',
      lat: 43.2329,
      lng: 0.0781,
      createdAt: iso(-86_400_000 * 18),
      updatedAt: iso(-86_400_000 * 4)
    },
    {
      id: 'loc_parking_01',
      ownerId: 'usr_owner_01',
      name: 'NEO® HUWART Eco-Parking',
      tag: 'Parking',
      address: 'ZAC Pyrénées Sud, 65310 Laloubère, France',
      lat: 43.2081,
      lng: 0.0725,
      createdAt: iso(-86_400_000 * 15),
      updatedAt: iso(-86_400_000 * 3)
    },
    {
      id: 'loc_work_01',
      ownerId: 'usr_owner_02',
      name: 'Plovdiv Assembly & R&D Hub',
      tag: 'Work',
      address: '42 Maritsa Blvd, 4000 Plovdiv, Bulgaria',
      lat: 42.1489,
      lng: 24.7495,
      createdAt: iso(-86_400_000 * 10),
      updatedAt: iso(-86_400_000 * 1)
    },
    {
      id: 'loc_resort_01',
      ownerId: 'usr_owner_01',
      name: 'Côte d’Azur Hospitality Site',
      tag: 'Resort',
      address: '88 Avenue de la Mer, 83400 Hyères, France',
      lat: 43.1205,
      lng: 6.1286,
      createdAt: iso(-86_400_000 * 7),
      updatedAt: iso(-86_400_000 * 1)
    }
  ];

  const stations = [
    {
      id: 'stn_ev_01',
      ownerId: 'usr_owner_01',
      locationId: 'loc_home_01',
      serialNumber: 'SCL-SCX1-2026-0001',
      name: 'NEO® SafeCharge X1 #01',
      assetType: 'EV_CHARGER_ALARM',
      model: 'SafeCharge X1 · 60 kW DC / 100 kWh Na-ion',
      address: '14 Rue des Oliviers, Tarbes, France',
      locationTag: 'Home',
      deviceApiKey: 'scl_dev_demo_safecharge_01',
      connectionStatus: 'ONLINE',
      securityState: 'NORMAL',
      lastHeartbeatAt: iso(-5_000),
      firmwareVersion: 'ESP32-S3-v2.4.1',
      latestMetrics: {
        powerKw: 48.6,
        voltageV: 500,
        currentA: 97.2,
        energyTodayKwh: 184.5,
        socPct: 86,
        temperatureC: 27.4,
        chargingActive: true
      },
      latestSecurity: {
        acousticHfDb: 38.2,
        grinderMatchScore: 3,
        acousticSpectrum: [18, 15, 14, 11, 9, 8, 7, 6],
        vibrationG: 0.05,
        tiltDeg: 0.1,
        hydraulicShock: false,
        cableLoopClosed: true,
        cableResistanceOhm: 0.38,
        doorTamperOpen: false,
        batterySocPct: 86,
        supplyVoltageV: 500,
        rssiDbm: -54,
        networkType: '4G_LTE'
      },
      createdAt: iso(-86_400_000 * 14),
      updatedAt: iso(-5_000)
    },
    {
      id: 'stn_ev_02',
      ownerId: 'usr_owner_01',
      locationId: 'loc_parking_01',
      serialNumber: 'SCL-SCX1-2026-0002',
      name: 'NEO® SafeCharge X1 #02 — North Bay',
      assetType: 'EV_CHARGER_ALARM',
      model: 'SafeCharge X1 · 60 kW DC / 100 kWh Na-ion',
      address: 'ZAC Pyrénées Sud, Laloubère, France',
      locationTag: 'Parking',
      deviceApiKey: 'scl_dev_demo_safecharge_02',
      connectionStatus: 'ONLINE',
      securityState: 'WARNING',
      lastHeartbeatAt: iso(-4_000),
      firmwareVersion: 'ESP32-S3-v2.4.1',
      latestMetrics: {
        powerKw: 22.4,
        voltageV: 496,
        currentA: 45.1,
        energyTodayKwh: 96.2,
        socPct: 74,
        temperatureC: 29.8,
        chargingActive: true
      },
      latestSecurity: {
        acousticHfDb: 78.5,
        grinderMatchScore: 54,
        acousticSpectrum: [34, 42, 55, 68, 76, 72, 61, 48],
        vibrationG: 0.82,
        tiltDeg: 1.4,
        hydraulicShock: false,
        cableLoopClosed: true,
        cableResistanceOhm: 0.44,
        doorTamperOpen: false,
        batterySocPct: 74,
        supplyVoltageV: 496,
        rssiDbm: -63,
        networkType: '4G_LTE'
      },
      createdAt: iso(-86_400_000 * 12),
      updatedAt: iso(-4_000)
    },
    {
      id: 'stn_ev_03',
      ownerId: 'usr_owner_02',
      locationId: 'loc_work_01',
      serialNumber: 'SCL-SCX1-2026-0003',
      name: 'NEO® SafeCharge X1 #03 — Depot',
      assetType: 'EV_CHARGER_ALARM',
      model: 'SafeCharge X1 · 60 kW DC',
      address: '42 Maritsa Blvd, Plovdiv, Bulgaria',
      locationTag: 'Work',
      deviceApiKey: 'scl_dev_demo_safecharge_03',
      connectionStatus: 'OFFLINE',
      securityState: 'NORMAL',
      lastHeartbeatAt: iso(-600_000),
      firmwareVersion: 'ESP32-S3-v2.3.9',
      latestMetrics: {
        powerKw: 0,
        voltageV: 0,
        currentA: 0,
        energyTodayKwh: 41.0,
        socPct: 62,
        temperatureC: 21.0,
        chargingActive: false
      },
      latestSecurity: {
        acousticHfDb: 31.0,
        grinderMatchScore: 0,
        acousticSpectrum: [12, 10, 9, 8, 7, 6, 5, 5],
        vibrationG: 0.01,
        tiltDeg: 0.0,
        hydraulicShock: false,
        cableLoopClosed: true,
        cableResistanceOhm: 0.41,
        doorTamperOpen: false,
        batterySocPct: 62,
        supplyVoltageV: 24,
        rssiDbm: -91,
        networkType: '4G_LTE'
      },
      createdAt: iso(-86_400_000 * 9),
      updatedAt: iso(-600_000)
    },
    {
      id: 'stn_pv_01',
      ownerId: 'usr_owner_01',
      locationId: 'loc_home_01',
      serialNumber: 'SCL-PV-2026-0104',
      name: 'NEO® Bifacial Solar Microgrid 48 kWp',
      assetType: 'SOLAR_PV',
      model: 'NEO® Bifacial MPPT Array 48 kWp',
      address: '14 Rue des Oliviers, Tarbes, France',
      locationTag: 'Home',
      deviceApiKey: 'scl_dev_demo_solar_01',
      connectionStatus: 'ONLINE',
      securityState: 'NORMAL',
      lastHeartbeatAt: iso(-6_000),
      firmwareVersion: 'MPPT-GW-v1.8.0',
      latestMetrics: {
        powerKw: 39.4,
        voltageV: 680,
        currentA: 57.9,
        energyTodayKwh: 218.7,
        temperatureC: 34.2
      },
      latestSecurity: {
        acousticHfDb: 34.0,
        grinderMatchScore: 1,
        acousticSpectrum: [14, 12, 11, 10, 9, 8, 7, 6],
        vibrationG: 0.02,
        tiltDeg: 0.0,
        hydraulicShock: false,
        cableLoopClosed: true,
        cableResistanceOhm: 0.25,
        doorTamperOpen: false,
        batterySocPct: 95,
        supplyVoltageV: 680,
        rssiDbm: -51,
        networkType: 'ETHERNET'
      },
      createdAt: iso(-86_400_000 * 11),
      updatedAt: iso(-6_000)
    },
    {
      id: 'stn_park_01',
      ownerId: 'usr_owner_01',
      locationId: 'loc_parking_01',
      serialNumber: 'SCL-PRK-2026-0201',
      name: 'NEO® HUWART Canopy Bay #01 (APER)',
      assetType: 'SMART_PARKING',
      model: 'NEO® HUWART Solar + Vegetated Bio-Canopy',
      address: 'ZAC Pyrénées Sud, Laloubère, France',
      locationTag: 'Parking',
      deviceApiKey: 'scl_dev_demo_parking_01',
      connectionStatus: 'ONLINE',
      securityState: 'NORMAL',
      lastHeartbeatAt: iso(-7_000),
      firmwareVersion: 'CANOPY-CTRL-v3.1.0',
      latestMetrics: {
        powerKw: 54.2,
        voltageV: 400,
        energyTodayKwh: 312.4,
        temperatureC: 24.5
      },
      latestSecurity: {
        acousticHfDb: 41.0,
        grinderMatchScore: 2,
        acousticSpectrum: [20, 18, 16, 13, 11, 9, 8, 7],
        vibrationG: 0.04,
        tiltDeg: 0.1,
        hydraulicShock: false,
        cableLoopClosed: true,
        cableResistanceOhm: 0.33,
        doorTamperOpen: false,
        batterySocPct: 91,
        supplyVoltageV: 400,
        rssiDbm: -58,
        networkType: 'WIFI'
      },
      createdAt: iso(-86_400_000 * 8),
      updatedAt: iso(-7_000)
    },
    {
      id: 'stn_wind_01',
      ownerId: 'usr_owner_02',
      locationId: 'loc_work_01',
      serialNumber: 'SCL-WND-2026-0301',
      name: 'NEO® Vertical Wind Turbine 15 kW',
      assetType: 'WIND_TURBINE',
      model: 'NEO® VAWT-15 Hybrid Microgrid',
      address: '42 Maritsa Blvd, Plovdiv, Bulgaria',
      locationTag: 'Work',
      deviceApiKey: 'scl_dev_demo_wind_01',
      connectionStatus: 'ONLINE',
      securityState: 'NORMAL',
      lastHeartbeatAt: iso(-8_000),
      firmwareVersion: 'VAWT-PLC-v1.4.2',
      latestMetrics: {
        powerKw: 9.8,
        voltageV: 420,
        energyTodayKwh: 104.6,
        temperatureC: 19.3
      },
      latestSecurity: {
        acousticHfDb: 44.0,
        grinderMatchScore: 4,
        acousticSpectrum: [26, 22, 18, 14, 12, 10, 8, 7],
        vibrationG: 0.14,
        tiltDeg: 0.3,
        hydraulicShock: false,
        cableLoopClosed: true,
        cableResistanceOhm: 0.29,
        doorTamperOpen: false,
        batterySocPct: 88,
        supplyVoltageV: 420,
        rssiDbm: -61,
        networkType: 'LORA'
      },
      createdAt: iso(-86_400_000 * 6),
      updatedAt: iso(-8_000)
    },
    {
      id: 'stn_hvac_01',
      ownerId: 'usr_owner_01',
      locationId: 'loc_resort_01',
      serialNumber: 'SCL-CLIM-2026-0404',
      name: 'NEO Clim® × TCL MZ Fleet #04',
      assetType: 'HVAC_AC',
      model: 'NEO Clim® MZ 12,000 BTU Inverter A+',
      address: '88 Avenue de la Mer, Hyères, France',
      locationTag: 'Resort',
      deviceApiKey: 'scl_dev_demo_hvac_01',
      connectionStatus: 'ONLINE',
      securityState: 'NORMAL',
      lastHeartbeatAt: iso(-5_500),
      firmwareVersion: 'HVAC-WIFI-v2.0.4',
      latestMetrics: {
        powerKw: 1.05,
        voltageV: 230,
        currentA: 4.56,
        energyTodayKwh: 8.4,
        temperatureC: 19.2
      },
      latestSecurity: {
        acousticHfDb: 49.0,
        grinderMatchScore: 1,
        acousticSpectrum: [24, 20, 16, 13, 10, 8, 7, 6],
        vibrationG: 0.08,
        tiltDeg: 0.0,
        hydraulicShock: false,
        cableLoopClosed: true,
        cableResistanceOhm: 0.2,
        doorTamperOpen: false,
        batterySocPct: 100,
        supplyVoltageV: 230,
        rssiDbm: -49,
        networkType: 'WIFI'
      },
      createdAt: iso(-86_400_000 * 5),
      updatedAt: iso(-5_500)
    }
  ];

  const telemetry = {};
  for (const s of stations) {
    telemetry[s.id] = [];
    for (let i = 11; i >= 0; i--) {
      const jitter = ((i % 3) - 1) * 0.03;
      telemetry[s.id].push({
        id: `tel_seed_${s.id}_${i}`,
        stationId: s.id,
        assetType: s.assetType,
        recordedAt: iso(-i * 30_000),
        powerKw: Math.max(0, Number((s.latestMetrics.powerKw * (1 + jitter)).toFixed(2))),
        metrics: clone(s.latestMetrics),
        security: clone(s.latestSecurity)
      });
    }
  }

  const alerts = [
    {
      id: 'alt_seed_warn_01',
      stationId: 'stn_ev_02',
      ownerId: 'usr_owner_01',
      severity: 'WARNING',
      status: 'OPEN',
      triggerCode: 'HIGH_FREQ_ACOUSTIC_SPIKE',
      title: 'Pre-Alert WARNING (HIGH_FREQ_ACOUSTIC_SPIKE, ELEVATED_VIBRATION)',
      message:
        'Suspicious pre-alert telemetry: HF noise 78.5 dB, grinder match 54%, vibration 0.82 G, tilt 1.4°, battery 74%.',
      signatureSnapshot: {
        acousticHfDb: 78.5,
        grinderMatchScore: 54,
        vibrationG: 0.82,
        cableLoopClosed: true,
        rssiDbm: -63
      },
      acknowledgedBy: null,
      acknowledgedAt: null,
      resolvedBy: null,
      resolvedAt: null,
      createdAt: iso(-120_000)
    },
    {
      id: 'alt_seed_res_01',
      stationId: 'stn_ev_01',
      ownerId: 'usr_owner_01',
      severity: 'ALARM',
      status: 'RESOLVED',
      triggerCode: 'DOOR_TAMPER_BREACH',
      title: 'Anti-Theft ALARM (DOOR_TAMPER_BREACH)',
      message: 'Scheduled technician hatch inspection verified & cleared via PIN.',
      signatureSnapshot: {
        acousticHfDb: 41.0,
        grinderMatchScore: 2,
        vibrationG: 0.28,
        doorTamperOpen: true,
        cableLoopClosed: true
      },
      acknowledgedBy: 'usr_admin_01',
      acknowledgedAt: iso(-86_400_000),
      resolvedBy: 'usr_admin_01',
      resolvedAt: iso(-86_300_000),
      createdAt: iso(-86_450_000)
    }
  ];

  return { users, locations, stations, telemetry, alerts };
}

function publicUser(u) {
  const { password: _ignored, ...rest } = u;
  return clone(rest);
}

function createHttpError(status, code, message) {
  const err = new Error(message);
  err.status = status;
  err.code = code;
  return err;
}

export class DemoBackend {
  constructor() {
    this.onRealtimeEvent = null;
    this.db = this.load();
  }

  load() {
    try {
      const raw = storage.getItem(DEMO_DB_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.users) && Array.isArray(parsed.stations)) {
          return parsed;
        }
      }
    } catch {
      // Corrupt cache; reseed
    }
    const fresh = buildInitialDemoData();
    this.save(fresh);
    return fresh;
  }

  save(db = this.db) {
    this.db = db;
    try {
      storage.setItem(DEMO_DB_KEY, JSON.stringify(db));
    } catch {
      // Ignore storage quota errors
    }
  }

  resetDemo() {
    const fresh = buildInitialDemoData();
    this.save(fresh);
    return fresh;
  }

  requireSessionUser(token) {
    if (!token || !token.startsWith('demo_access:')) {
      throw createHttpError(401, 'INVALID_TOKEN', 'Demo session expired.');
    }
    const userId = token.slice('demo_access:'.length);
    const user = this.db.users.find((u) => u.id === userId && u.isActive);
    if (!user) throw createHttpError(401, 'USER_INACTIVE', 'User not found or disabled.');
    return user;
  }

  requireAdmin(token) {
    const user = this.requireSessionUser(token);
    if (user.role !== 'ADMIN') {
      throw createHttpError(403, 'FORBIDDEN', 'ADMIN role is required.');
    }
    return user;
  }

  login(email, password) {
    const norm = String(email || '').trim().toLowerCase();
    const user = this.db.users.find((u) => u.email.toLowerCase() === norm);
    if (!user || user.password !== password) {
      throw createHttpError(401, 'INVALID_CREDENTIALS', 'Invalid email or password.');
    }
    if (!user.isActive) {
      throw createHttpError(403, 'ACCOUNT_DISABLED', 'Account is disabled.');
    }
    return {
      accessToken: `demo_access:${user.id}`,
      refreshToken: `demo_refresh:${user.id}`,
      expiresInSec: 86400,
      user: publicUser(user)
    };
  }

  me(token) {
    return { user: publicUser(this.requireSessionUser(token)) };
  }

  // Locations
  listLocations(token) {
    const actor = this.requireSessionUser(token);
    const rows =
      actor.role === 'ADMIN'
        ? this.db.locations
        : this.db.locations.filter((l) => l.ownerId === actor.id);
    return { locations: clone(rows) };
  }

  createLocation(token, payload) {
    const actor = this.requireSessionUser(token);
    const now = new Date().toISOString();
    const loc = {
      id: makeId('loc'),
      ownerId: actor.role === 'ADMIN' && payload.ownerId ? payload.ownerId : actor.id,
      name: String(payload.name || '').trim(),
      tag: String(payload.tag || 'Home').trim(),
      address: String(payload.address || '').trim(),
      lat: payload.lat ?? null,
      lng: payload.lng ?? null,
      createdAt: now,
      updatedAt: now
    };
    this.db.locations.push(loc);
    this.save();
    return { location: clone(loc) };
  }

  updateLocation(token, id, payload) {
    const actor = this.requireSessionUser(token);
    const idx = this.db.locations.findIndex((l) => l.id === id);
    if (idx === -1) throw createHttpError(404, 'LOCATION_NOT_FOUND', 'Location not found.');
    if (actor.role !== 'ADMIN' && this.db.locations[idx].ownerId !== actor.id) {
      throw createHttpError(403, 'FORBIDDEN', 'Forbidden.');
    }
    this.db.locations[idx] = {
      ...this.db.locations[idx],
      ...payload,
      id,
      updatedAt: new Date().toISOString()
    };
    this.save();
    return { location: clone(this.db.locations[idx]) };
  }

  deleteLocation(token, id) {
    const actor = this.requireSessionUser(token);
    const loc = this.db.locations.find((l) => l.id === id);
    if (!loc) throw createHttpError(404, 'LOCATION_NOT_FOUND', 'Location not found.');
    if (actor.role !== 'ADMIN' && loc.ownerId !== actor.id) {
      throw createHttpError(403, 'FORBIDDEN', 'Forbidden.');
    }
    this.db.locations = this.db.locations.filter((l) => l.id !== id);
    this.save();
    return { ok: true };
  }

  // Stations
  listStations(token) {
    const actor = this.requireSessionUser(token);
    const rows =
      actor.role === 'ADMIN'
        ? this.db.stations
        : this.db.stations.filter((s) => s.ownerId === actor.id);
    return { stations: clone(rows) };
  }

  getStation(token, id) {
    const st = this.requireStationAccess(token, id);
    return { station: clone(st) };
  }

  requireStationAccess(token, id) {
    const actor = this.requireSessionUser(token);
    const st = this.db.stations.find((s) => s.id === id);
    if (!st) throw createHttpError(404, 'STATION_NOT_FOUND', 'Station not found.');
    if (actor.role !== 'ADMIN' && st.ownerId !== actor.id) {
      throw createHttpError(403, 'FORBIDDEN', 'Forbidden.');
    }
    return st;
  }

  createStation(token, payload) {
    const actor = this.requireSessionUser(token);
    const serial = String(payload.serialNumber || '').trim();
    if (this.db.stations.some((s) => s.serialNumber.toLowerCase() === serial.toLowerCase())) {
      throw createHttpError(409, 'SERIAL_EXISTS', `Serial "${serial}" already exists.`);
    }
    const loc = payload.locationId
      ? this.db.locations.find((l) => l.id === payload.locationId)
      : null;

    const now = new Date().toISOString();
    const st = {
      id: makeId('stn'),
      ownerId: actor.role === 'ADMIN' && payload.ownerId ? payload.ownerId : actor.id,
      locationId: loc ? loc.id : null,
      serialNumber: serial,
      name: String(payload.name || '').trim(),
      assetType: payload.assetType || 'EV_CHARGER_ALARM',
      model: String(payload.model || 'SafeCharge X1 · 60 kW DC / Na-ion').trim(),
      address: String(payload.address || loc?.address || 'Custom Address').trim(),
      locationTag: String(payload.locationTag || loc?.tag || 'Home').trim(),
      deviceApiKey: makeDeviceKey(),
      connectionStatus: 'ONLINE',
      securityState: 'NORMAL',
      lastHeartbeatAt: now,
      firmwareVersion: 'ESP32-S3-v2.4.1',
      latestMetrics: { powerKw: 0, voltageV: 500, currentA: 0, energyTodayKwh: 0, socPct: 90 },
      latestSecurity: {
        acousticHfDb: 35.0,
        grinderMatchScore: 2,
        acousticSpectrum: [16, 14, 12, 10, 9, 8, 7, 6],
        vibrationG: 0.03,
        tiltDeg: 0.1,
        hydraulicShock: false,
        cableLoopClosed: true,
        cableResistanceOhm: 0.38,
        doorTamperOpen: false,
        batterySocPct: 90,
        supplyVoltageV: 500,
        rssiDbm: -55,
        networkType: '4G_LTE'
      },
      createdAt: now,
      updatedAt: now
    };
    this.db.stations.push(st);
    this.db.telemetry[st.id] = [
      {
        id: makeId('tel'),
        stationId: st.id,
        assetType: st.assetType,
        recordedAt: now,
        powerKw: 0,
        metrics: clone(st.latestMetrics),
        security: clone(st.latestSecurity)
      }
    ];
    this.save();
    return { station: clone(st) };
  }

  updateStation(token, id, payload) {
    const actor = this.requireSessionUser(token);
    const idx = this.db.stations.findIndex((s) => s.id === id);
    if (idx === -1) throw createHttpError(404, 'STATION_NOT_FOUND', 'Station not found.');
    if (actor.role !== 'ADMIN' && this.db.stations[idx].ownerId !== actor.id) {
      throw createHttpError(403, 'FORBIDDEN', 'Forbidden.');
    }
    const nextOwner =
      actor.role === 'ADMIN' && payload.ownerId ? payload.ownerId : this.db.stations[idx].ownerId;
    this.db.stations[idx] = {
      ...this.db.stations[idx],
      ...payload,
      ownerId: nextOwner,
      id,
      updatedAt: new Date().toISOString()
    };
    this.save();
    return { station: clone(this.db.stations[idx]) };
  }

  deleteStation(token, id) {
    this.requireStationAccess(token, id);
    this.db.stations = this.db.stations.filter((s) => s.id !== id);
    delete this.db.telemetry[id];
    this.db.alerts = this.db.alerts.filter((a) => a.stationId !== id);
    this.save();
    return { ok: true };
  }

  getStationTelemetry(token, id, limit = 30) {
    this.requireStationAccess(token, id);
    const rows = (this.db.telemetry[id] || []).slice(-limit).reverse();
    return { points: clone(rows) };
  }

  simulateStation(token, id, scenario) {
    const st = this.requireStationAccess(token, id);
    const now = new Date().toISOString();
    let secPatch;
    let metricsPatch = {};
    let nextState = 'NORMAL';
    let alertObj = null;

    if (scenario === 'WARNING_NOISE') {
      nextState = 'WARNING';
      secPatch = {
        acousticHfDb: 81.4,
        grinderMatchScore: 58,
        acousticSpectrum: [38, 46, 62, 74, 82, 79, 64, 51],
        vibrationG: 0.91,
        tiltDeg: 2.3,
        hydraulicShock: false,
        cableLoopClosed: true,
        doorTamperOpen: false,
        rssiDbm: -61
      };
      alertObj = {
        id: makeId('alt'),
        stationId: st.id,
        ownerId: st.ownerId,
        severity: 'WARNING',
        status: 'OPEN',
        triggerCode: 'HIGH_FREQ_ACOUSTIC_SPIKE',
        title: 'Pre-Alert WARNING (HIGH_FREQ_ACOUSTIC_SPIKE, SUSPICIOUS_HF_SPECTRUM)',
        message: 'Suspicious pre-alert telemetry: HF noise 81.4 dB, grinder match 58%, vibration 0.91 G.',
        signatureSnapshot: clone(secPatch),
        acknowledgedBy: null,
        acknowledgedAt: null,
        resolvedBy: null,
        resolvedAt: null,
        createdAt: now
      };
    } else if (scenario === 'ALARM_DOOR_TAMPER') {
      nextState = 'ALARM';
      metricsPatch = { powerKw: 0, chargingActive: false };
      secPatch = {
        acousticHfDb: 86.0,
        grinderMatchScore: 32,
        acousticSpectrum: [58, 64, 52, 48, 44, 38, 30, 26],
        vibrationG: 1.65,
        tiltDeg: 6.4,
        hydraulicShock: false,
        cableLoopClosed: true,
        doorTamperOpen: true,
        rssiDbm: -64
      };
      alertObj = {
        id: makeId('alt'),
        stationId: st.id,
        ownerId: st.ownerId,
        severity: 'ALARM',
        status: 'OPEN',
        triggerCode: 'DOOR_TAMPER_BREACH',
        title: 'Anti-Theft ALARM (DOOR_TAMPER_BREACH)',
        message: 'Armored glass / service hatch forced open without PIN/QR authorization.',
        signatureSnapshot: clone(secPatch),
        acknowledgedBy: null,
        acknowledgedAt: null,
        resolvedBy: null,
        resolvedAt: null,
        createdAt: now
      };
    } else if (scenario === 'ALARM_GRINDER_CUT') {
      nextState = 'ALARM';
      metricsPatch = { powerKw: 0, chargingActive: false };
      secPatch = {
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
      };
      alertObj = {
        id: makeId('alt'),
        stationId: st.id,
        ownerId: st.ownerId,
        severity: 'ALARM',
        status: 'OPEN',
        triggerCode: 'CABLE_LOOP_OPEN',
        title: 'Anti-Theft ALARM (CABLE_LOOP_OPEN, ANGLE_GRINDER_CUTTING)',
        message: 'Confirmed attack: grinder signature 96%, vibration 2.74 G, copper cable loop BROKEN!',
        signatureSnapshot: clone(secPatch),
        acknowledgedBy: null,
        acknowledgedAt: null,
        resolvedBy: null,
        resolvedAt: null,
        createdAt: now
      };
    } else {
      nextState = 'NORMAL';
      metricsPatch = {
        powerKw: st.assetType === 'EV_CHARGER_ALARM' ? 46.2 : st.latestMetrics.powerKw || 18.4,
        chargingActive: true
      };
      secPatch = {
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
      };
    }

    st.connectionStatus = 'ONLINE';
    st.securityState = nextState === 'ALARM' ? 'ALARM' : st.securityState === 'ALARM' && scenario !== 'NORMAL' ? 'ALARM' : nextState;
    st.lastHeartbeatAt = now;
    st.updatedAt = now;
    st.latestMetrics = { ...st.latestMetrics, ...metricsPatch };
    st.latestSecurity = { ...st.latestSecurity, ...secPatch };

    this.db.telemetry[st.id] = this.db.telemetry[st.id] || [];
    this.db.telemetry[st.id].push({
      id: makeId('tel'),
      stationId: st.id,
      assetType: st.assetType,
      recordedAt: now,
      powerKw: Number(st.latestMetrics.powerKw || 0),
      metrics: clone(st.latestMetrics),
      security: clone(st.latestSecurity)
    });

    if (alertObj) {
      this.db.alerts.unshift(alertObj);
    }
    this.save();

    if (alertObj && this.onRealtimeEvent) {
      this.onRealtimeEvent({ type: 'alert:created', payload: clone(alertObj) });
    }
    return { station: clone(st), alert: alertObj ? clone(alertObj) : null };
  }

  resetStationAlarm(token, id) {
    const actor = this.requireSessionUser(token);
    const st = this.requireStationAccess(token, id);
    const now = new Date().toISOString();
    let resolvedCount = 0;

    this.db.alerts = this.db.alerts.map((a) => {
      if (a.stationId === st.id && (a.status === 'OPEN' || a.status === 'ACKNOWLEDGED')) {
        resolvedCount++;
        return {
          ...a,
          status: 'RESOLVED',
          acknowledgedBy: a.acknowledgedBy || actor.id,
          acknowledgedAt: a.acknowledgedAt || now,
          resolvedBy: actor.id,
          resolvedAt: now
        };
      }
      return a;
    });

    st.securityState = 'NORMAL';
    st.updatedAt = now;
    st.latestSecurity = {
      ...st.latestSecurity,
      acousticHfDb: 36,
      grinderMatchScore: 2,
      acousticSpectrum: [18, 16, 14, 12, 10, 9, 8, 7],
      vibrationG: 0.04,
      tiltDeg: 0.1,
      hydraulicShock: false,
      cableLoopClosed: true,
      cableResistanceOhm: 0.39,
      doorTamperOpen: false
    };
    this.save();
    return { station: clone(st), resolvedCount };
  }

  // Alerts
  listAlerts(token) {
    const actor = this.requireSessionUser(token);
    const rows =
      actor.role === 'ADMIN'
        ? this.db.alerts
        : this.db.alerts.filter((a) => a.ownerId === actor.id);
    return { alerts: clone(rows) };
  }

  acknowledgeAlert(token, id) {
    const actor = this.requireSessionUser(token);
    const al = this.db.alerts.find((a) => a.id === id);
    if (!al) throw createHttpError(404, 'ALERT_NOT_FOUND', 'Alert not found.');
    if (actor.role !== 'ADMIN' && al.ownerId !== actor.id) {
      throw createHttpError(403, 'FORBIDDEN', 'Forbidden.');
    }
    al.status = 'ACKNOWLEDGED';
    al.acknowledgedBy = actor.id;
    al.acknowledgedAt = new Date().toISOString();
    this.save();
    return { alert: clone(al) };
  }

  resolveAlert(token, id) {
    const actor = this.requireSessionUser(token);
    const al = this.db.alerts.find((a) => a.id === id);
    if (!al) throw createHttpError(404, 'ALERT_NOT_FOUND', 'Alert not found.');
    if (actor.role !== 'ADMIN' && al.ownerId !== actor.id) {
      throw createHttpError(403, 'FORBIDDEN', 'Forbidden.');
    }
    const now = new Date().toISOString();
    al.status = 'RESOLVED';
    al.acknowledgedBy = al.acknowledgedBy || actor.id;
    al.acknowledgedAt = al.acknowledgedAt || now;
    al.resolvedBy = actor.id;
    al.resolvedAt = now;

    const stillOpen = this.db.alerts.some(
      (x) => x.stationId === al.stationId && (x.status === 'OPEN' || x.status === 'ACKNOWLEDGED')
    );
    if (!stillOpen) {
      const st = this.db.stations.find((s) => s.id === al.stationId);
      if (st) st.securityState = 'NORMAL';
    }
    this.save();
    return { alert: clone(al) };
  }

  // Admin Users
  listUsers(token) {
    this.requireAdmin(token);
    return { users: this.db.users.map(publicUser) };
  }

  createUser(token, payload) {
    this.requireAdmin(token);
    const email = String(payload.email || '').trim().toLowerCase();
    if (this.db.users.some((u) => u.email.toLowerCase() === email)) {
      throw createHttpError(409, 'EMAIL_EXISTS', `Email "${email}" already exists.`);
    }
    const now = new Date().toISOString();
    const user = {
      id: makeId('usr'),
      email,
      fullName: String(payload.fullName || '').trim(),
      role: payload.role === 'ADMIN' ? 'ADMIN' : 'USER',
      password: String(payload.password || 'User123!'),
      isActive: true,
      preferredLang: payload.preferredLang || 'en',
      createdAt: now,
      updatedAt: now
    };
    this.db.users.push(user);
    this.save();
    return { user: publicUser(user) };
  }

  updateUser(token, id, payload) {
    const actor = this.requireAdmin(token);
    const idx = this.db.users.findIndex((u) => u.id === id);
    if (idx === -1) throw createHttpError(404, 'USER_NOT_FOUND', 'User not found.');
    if (id === actor.id && payload.isActive === false) {
      throw createHttpError(400, 'CANNOT_DISABLE_SELF', 'Cannot disable yourself.');
    }
    this.db.users[idx] = {
      ...this.db.users[idx],
      ...payload,
      id,
      updatedAt: new Date().toISOString()
    };
    this.save();
    return { user: publicUser(this.db.users[idx]) };
  }

  deleteUser(token, id) {
    const actor = this.requireAdmin(token);
    if (id === actor.id) {
      throw createHttpError(400, 'CANNOT_DELETE_SELF', 'Cannot delete yourself.');
    }
    this.db.users = this.db.users.filter((u) => u.id !== id);
    this.save();
    return { ok: true };
  }
}
