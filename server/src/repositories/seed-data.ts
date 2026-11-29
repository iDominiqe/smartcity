import type {
  AlertEvent,
  Location,
  Station,
  TelemetryPoint,
  User
} from '../domain/types.js';
import { hashPassword } from '../utils/crypto.js';

export interface DemoSeedBundle {
  users: User[];
  locations: Location[];
  stations: Station[];
  telemetryPoints: TelemetryPoint[];
  alerts: AlertEvent[];
}

/**
 * Generates the initial Smart-City-Led demo dataset (shared by Memory & MySQL adapters).
 */
export function buildDemoSeedData(): DemoSeedBundle {
  const now = Date.now();
  const iso = (offsetMs = 0) => new Date(now + offsetMs).toISOString();

  const adminUser: User = {
    id: 'usr_admin_01',
    email: 'admin@smart-city-led.com',
    fullName: 'Dominique Admin (Smart-City-Led)',
    role: 'ADMIN',
    passwordHash: hashPassword('Admin123!'),
    isActive: true,
    preferredLang: 'en',
    createdAt: iso(-86_400_000 * 30),
    updatedAt: iso(-86_400_000 * 5)
  };

  const ownerUser: User = {
    id: 'usr_owner_01',
    email: 'owner@smart-city-led.com',
    fullName: 'Jean-Luc Martin (Station Owner)',
    role: 'USER',
    passwordHash: hashPassword('User123!'),
    isActive: true,
    preferredLang: 'fr',
    createdAt: iso(-86_400_000 * 20),
    updatedAt: iso(-86_400_000 * 2)
  };

  const operatorUser: User = {
    id: 'usr_owner_02',
    email: 'operator@smart-city-led.com',
    fullName: 'Elena Petrova (Plovdiv Hub)',
    role: 'USER',
    passwordHash: hashPassword('User123!'),
    isActive: true,
    preferredLang: 'bg',
    createdAt: iso(-86_400_000 * 12),
    updatedAt: iso(-86_400_000 * 1)
  };

  const locations: Location[] = [
    {
      id: 'loc_home_01',
      ownerId: ownerUser.id,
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
      ownerId: ownerUser.id,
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
      ownerId: operatorUser.id,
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
      ownerId: ownerUser.id,
      name: 'Côte d’Azur Hospitality Site',
      tag: 'Resort',
      address: '88 Avenue de la Mer, 83400 Hyères, France',
      lat: 43.1205,
      lng: 6.1286,
      createdAt: iso(-86_400_000 * 7),
      updatedAt: iso(-86_400_000 * 1)
    }
  ];

  const stations: Station[] = [
    {
      id: 'stn_ev_01',
      ownerId: ownerUser.id,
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
      metadata: { maxPowerKw: 60, voltageDc: 500, naIonCapacityKwh: 100, armoredDoor: true },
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
      ownerId: ownerUser.id,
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
      metadata: { maxPowerKw: 60, voltageDc: 500, naIonCapacityKwh: 100, armoredDoor: true },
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
      ownerId: operatorUser.id,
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
      metadata: { maxPowerKw: 60, voltageDc: 500 },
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
      ownerId: ownerUser.id,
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
      metadata: { peakKwp: 48, inverterCount: 2 },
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
      ownerId: ownerUser.id,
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
      metadata: { baysOccupied: 14, totalBays: 20, ledDimmingPct: 80 },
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
      ownerId: operatorUser.id,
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
      metadata: { windSpeedMs: 7.4, rotorRpm: 148 },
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
      ownerId: ownerUser.id,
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
      metadata: { mode: 'COOL', targetTempC: 19, fanSpeed: 'HIGH' },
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

  const telemetryPoints: TelemetryPoint[] = [];
  for (const s of stations) {
    for (let i = 11; i >= 0; i--) {
      const ts = iso(-i * 30_000);
      const jitter = ((i % 3) - 1) * 0.03;
      telemetryPoints.push({
        id: `tel_seed_${s.id}_${i}`,
        stationId: s.id,
        assetType: s.assetType,
        recordedAt: ts,
        powerKw: Math.max(0, Number((s.latestMetrics.powerKw * (1 + jitter)).toFixed(2))),
        metrics: { ...s.latestMetrics },
        security: { ...s.latestSecurity }
      });
    }
  }

  const alerts: AlertEvent[] = [
    {
      id: 'alt_seed_warn_01',
      stationId: 'stn_ev_02',
      ownerId: ownerUser.id,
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
      ownerId: ownerUser.id,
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
      acknowledgedBy: adminUser.id,
      acknowledgedAt: iso(-86_400_000),
      resolvedBy: adminUser.id,
      resolvedAt: iso(-86_300_000),
      createdAt: iso(-86_450_000)
    }
  ];

  return {
    users: [adminUser, ownerUser, operatorUser],
    locations,
    stations,
    telemetryPoints,
    alerts
  };
}
