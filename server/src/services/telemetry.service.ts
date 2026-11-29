import {
  DEFAULT_SECURITY_CHANNELS,
  evaluateSecurityTelemetry
} from '../domain/telemetry-analyzer.js';
import type {
  AlertEvent,
  AlertSeverity,
  AlertStatus,
  AssetMetrics,
  SecurityChannels,
  Station,
  TelemetryPoint
} from '../domain/types.js';
import type { IDatabaseAdapter } from '../repositories/interfaces.js';
import { generateId } from '../utils/crypto.js';
import { AppError } from '../utils/errors.js';
import type { RealtimeService } from './realtime.service.js';
import type { ActorContext, StationService } from './station.service.js';

export interface TelemetryIngestInput {
  metrics?: Partial<AssetMetrics>;
  security?: Partial<SecurityChannels>;
  firmwareVersion?: string;
}

export interface DirectAlertInput {
  severity: 'WARNING' | 'ALARM';
  triggerCode: string;
  title: string;
  message: string;
  security?: Partial<SecurityChannels>;
}

export class TelemetryService {
  constructor(
    private readonly db: IDatabaseAdapter,
    private readonly stationService: StationService,
    private readonly realtime: RealtimeService
  ) {}

  async recordHeartbeat(
    station: Station,
    payload: { firmwareVersion?: string; rssiDbm?: number; supplyVoltageV?: number }
  ): Promise<Station> {
    const now = new Date().toISOString();
    const nextSecurity: SecurityChannels = {
      ...station.latestSecurity,
      ...(payload.rssiDbm !== undefined ? { rssiDbm: payload.rssiDbm } : {}),
      ...(payload.supplyVoltageV !== undefined
        ? { supplyVoltageV: payload.supplyVoltageV }
        : {})
    };

    const updated = await this.db.stations.update(station.id, {
      connectionStatus: 'ONLINE',
      lastHeartbeatAt: now,
      updatedAt: now,
      latestSecurity: nextSecurity,
      ...(payload.firmwareVersion ? { firmwareVersion: payload.firmwareVersion } : {})
    });

    if (!updated) throw new AppError(404, 'STATION_NOT_FOUND', 'Station not found.');

    this.realtime.broadcastToAuthorized(
      updated.ownerId,
      'station:status',
      this.stationService.toPublicStation(updated, false)
    );
    return updated;
  }

  async recordTelemetry(
    station: Station,
    input: TelemetryIngestInput
  ): Promise<{ station: Station; point: TelemetryPoint; alert: AlertEvent | null }> {
    const now = new Date().toISOString();
    const mergedSecurity: SecurityChannels = {
      ...DEFAULT_SECURITY_CHANNELS,
      ...station.latestSecurity,
      ...(input.security ?? {})
    };
    const mergedMetrics: AssetMetrics = {
      ...station.latestMetrics,
      ...(input.metrics ?? {}),
      powerKw: input.metrics?.powerKw ?? station.latestMetrics.powerKw ?? 0
    };

    const evaluation = evaluateSecurityTelemetry(mergedSecurity);

    const point: TelemetryPoint = {
      id: generateId('tel'),
      stationId: station.id,
      assetType: station.assetType,
      recordedAt: now,
      powerKw: mergedMetrics.powerKw,
      metrics: mergedMetrics,
      security: mergedSecurity
    };
    await this.db.telemetry.append(point);

    // Keep ALARM sticky until operator acknowledges/resets, unless explicit all-clear reset
    const nextSecurityState =
      evaluation.state === 'ALARM'
        ? 'ALARM'
        : station.securityState === 'ALARM' && evaluation.state !== 'NORMAL'
        ? 'ALARM'
        : evaluation.state;

    const updatedStation = await this.db.stations.update(station.id, {
      connectionStatus: 'ONLINE',
      securityState: nextSecurityState,
      lastHeartbeatAt: now,
      updatedAt: now,
      latestMetrics: mergedMetrics,
      latestSecurity: mergedSecurity,
      ...(input.firmwareVersion ? { firmwareVersion: input.firmwareVersion } : {})
    });
    if (!updatedStation) throw new AppError(404, 'STATION_NOT_FOUND', 'Station not found.');

    let createdAlert: AlertEvent | null = null;
    if (evaluation.state === 'WARNING' || evaluation.state === 'ALARM') {
      const recentOpen = await this.db.alerts.list({
        stationId: station.id,
        status: 'OPEN',
        limit: 5
      });
      const duplicateSameTrigger = recentOpen.find(
        (a) =>
          a.triggerCode === evaluation.triggerCode &&
          a.severity === evaluation.state &&
          Date.now() - new Date(a.createdAt).getTime() < 15_000
      );

      if (!duplicateSameTrigger) {
        createdAlert = await this.db.alerts.create({
          id: generateId('alt'),
          stationId: station.id,
          ownerId: station.ownerId,
          severity: evaluation.state,
          status: 'OPEN',
          triggerCode: evaluation.triggerCode,
          title: evaluation.title,
          message: evaluation.message,
          signatureSnapshot: mergedSecurity,
          acknowledgedBy: null,
          acknowledgedAt: null,
          resolvedBy: null,
          resolvedAt: null,
          createdAt: now
        });
      }
    }

    const publicStation = this.stationService.toPublicStation(updatedStation, false);
    this.realtime.broadcastToAuthorized(updatedStation.ownerId, 'station:telemetry', {
      station: publicStation,
      point,
      evaluation
    });

    if (createdAlert) {
      this.realtime.broadcastToAuthorized(
        updatedStation.ownerId,
        'alert:created',
        createdAlert
      );
    }

    return { station: updatedStation, point, alert: createdAlert };
  }

  async recordDirectAlert(
    station: Station,
    input: DirectAlertInput
  ): Promise<{ station: Station; alert: AlertEvent }> {
    const now = new Date().toISOString();
    const mergedSecurity: SecurityChannels = {
      ...DEFAULT_SECURITY_CHANNELS,
      ...station.latestSecurity,
      ...(input.security ?? {})
    };

    const nextState =
      input.severity === 'ALARM' || station.securityState === 'ALARM'
        ? 'ALARM'
        : 'WARNING';

    const updated = await this.db.stations.update(station.id, {
      connectionStatus: 'ONLINE',
      securityState: nextState,
      lastHeartbeatAt: now,
      updatedAt: now,
      latestSecurity: mergedSecurity
    });
    if (!updated) throw new AppError(404, 'STATION_NOT_FOUND', 'Station not found.');

    const alert = await this.db.alerts.create({
      id: generateId('alt'),
      stationId: station.id,
      ownerId: station.ownerId,
      severity: input.severity,
      status: 'OPEN',
      triggerCode: input.triggerCode,
      title: input.title,
      message: input.message,
      signatureSnapshot: mergedSecurity,
      acknowledgedBy: null,
      acknowledgedAt: null,
      resolvedBy: null,
      resolvedAt: null,
      createdAt: now
    });

    this.realtime.broadcastToAuthorized(
      updated.ownerId,
      'station:status',
      this.stationService.toPublicStation(updated, false)
    );
    this.realtime.broadcastToAuthorized(updated.ownerId, 'alert:created', alert);

    return { station: updated, alert };
  }

  async listStationTelemetry(
    actor: ActorContext,
    stationId: string,
    limit = 40
  ): Promise<TelemetryPoint[]> {
    await this.stationService.requireAccessibleStation(actor, stationId);
    return this.db.telemetry.listByStation(stationId, limit);
  }

  async listAlerts(
    actor: ActorContext,
    filters?: {
      stationId?: string;
      status?: AlertStatus;
      severity?: AlertSeverity;
      limit?: number;
    }
  ): Promise<AlertEvent[]> {
    return this.db.alerts.list({
      ownerId: actor.role === 'ADMIN' ? undefined : actor.userId,
      stationId: filters?.stationId,
      status: filters?.status,
      severity: filters?.severity,
      limit: filters?.limit ?? 100
    });
  }

  async acknowledgeAlert(actor: ActorContext, alertId: string): Promise<AlertEvent> {
    const alert = await this.db.alerts.findById(alertId);
    if (!alert) throw new AppError(404, 'ALERT_NOT_FOUND', 'Alert not found.');
    if (actor.role !== 'ADMIN' && alert.ownerId !== actor.userId) {
      throw new AppError(403, 'FORBIDDEN', 'You do not have permission for this alert.');
    }

    const now = new Date().toISOString();
    const updated = await this.db.alerts.update(alertId, {
      status: 'ACKNOWLEDGED',
      acknowledgedBy: actor.userId,
      acknowledgedAt: now
    });
    if (!updated) throw new AppError(404, 'ALERT_NOT_FOUND', 'Alert not found.');

    this.realtime.broadcastToAuthorized(updated.ownerId, 'alert:updated', updated);
    return updated;
  }

  async resolveAlert(actor: ActorContext, alertId: string): Promise<AlertEvent> {
    const alert = await this.db.alerts.findById(alertId);
    if (!alert) throw new AppError(404, 'ALERT_NOT_FOUND', 'Alert not found.');
    if (actor.role !== 'ADMIN' && alert.ownerId !== actor.userId) {
      throw new AppError(403, 'FORBIDDEN', 'You do not have permission for this alert.');
    }

    const now = new Date().toISOString();
    const updated = await this.db.alerts.update(alertId, {
      status: 'RESOLVED',
      acknowledgedBy: alert.acknowledgedBy ?? actor.userId,
      acknowledgedAt: alert.acknowledgedAt ?? now,
      resolvedBy: actor.userId,
      resolvedAt: now
    });
    if (!updated) throw new AppError(404, 'ALERT_NOT_FOUND', 'Alert not found.');

    this.realtime.broadcastToAuthorized(updated.ownerId, 'alert:updated', updated);

    // If no more OPEN/ACKNOWLEDGED alerts remain for this station, normalize station securityState
    const remaining = await this.db.alerts.list({ stationId: updated.stationId, limit: 50 });
    const stillActive = remaining.some(
      (a) => a.status === 'OPEN' || a.status === 'ACKNOWLEDGED'
    );
    if (!stillActive) {
      const st = await this.db.stations.findById(updated.stationId);
      if (st && st.securityState !== 'NORMAL') {
        const cleanSt = await this.db.stations.update(st.id, {
          securityState: 'NORMAL',
          updatedAt: now
        });
        if (cleanSt) {
          this.realtime.broadcastToAuthorized(
            cleanSt.ownerId,
            'station:status',
            this.stationService.toPublicStation(cleanSt, false)
          );
        }
      }
    }

    return updated;
  }

  async resetStationAlarm(
    actor: ActorContext,
    stationId: string
  ): Promise<{ station: Station; resolvedCount: number }> {
    const station = await this.stationService.requireAccessibleStation(actor, stationId);
    const now = new Date().toISOString();

    const stationAlerts = await this.db.alerts.list({ stationId: station.id, limit: 100 });
    let resolvedCount = 0;
    for (const al of stationAlerts) {
      if (al.status === 'OPEN' || al.status === 'ACKNOWLEDGED') {
        const updatedAlert = await this.db.alerts.update(al.id, {
          status: 'RESOLVED',
          acknowledgedBy: al.acknowledgedBy ?? actor.userId,
          acknowledgedAt: al.acknowledgedAt ?? now,
          resolvedBy: actor.userId,
          resolvedAt: now
        });
        if (updatedAlert) {
          resolvedCount++;
          this.realtime.broadcastToAuthorized(
            updatedAlert.ownerId,
            'alert:updated',
            updatedAlert
          );
        }
      }
    }

    const updatedStation = await this.db.stations.update(station.id, {
      securityState: 'NORMAL',
      latestSecurity: {
        ...station.latestSecurity,
        acousticHfDb: 36,
        grinderMatchScore: 2,
        acousticSpectrum: [18, 16, 14, 12, 10, 9, 8, 7],
        vibrationG: 0.04,
        tiltDeg: 0.1,
        hydraulicShock: false,
        cableLoopClosed: true,
        doorTamperOpen: false
      },
      updatedAt: now
    });

    if (!updatedStation) throw new AppError(404, 'STATION_NOT_FOUND', 'Station not found.');

    this.realtime.broadcastToAuthorized(
      updatedStation.ownerId,
      'station:status',
      this.stationService.toPublicStation(updatedStation, false)
    );

    return { station: updatedStation, resolvedCount };
  }

  /**
   * Periodic watchdog that transitions ONLINE stations to OFFLINE if their
   * last heartbeat exceeded `HEARTBEAT_TIMEOUT_SEC`.
   */
  async runOfflineWatchdog(): Promise<number> {
    const allStations = await this.db.stations.list();
    let changed = 0;
    const now = new Date().toISOString();

    for (const st of allStations) {
      const effective = this.stationService.computeConnectionStatus(st);
      if (st.connectionStatus !== effective) {
        const updated = await this.db.stations.update(st.id, {
          connectionStatus: effective,
          updatedAt: now
        });
        if (updated) {
          changed++;
          this.realtime.broadcastToAuthorized(
            updated.ownerId,
            'station:status',
            this.stationService.toPublicStation(updated, false)
          );
        }
      }
    }
    return changed;
  }
}
