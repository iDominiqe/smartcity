/**
 * Pure UI HTML render helpers for Smart-City-Led Control Platform.
 */
import { icon as svgIcon } from './icons.js';

export function esc(val) {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function formatRelativeTime(iso, neverLabel = 'Never') {
  if (!iso) return neverLabel;
  const diffSec = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
  if (diffSec < 5) return 'just now';
  if (diffSec < 60) return `${diffSec}s ago`;
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  return new Date(iso).toLocaleDateString();
}

export const ASSET_ICONS = {
  EV_CHARGER_ALARM: 'evCharger',
  SOLAR_PV: 'solar',
  SMART_PARKING: 'parking',
  WIND_TURBINE: 'wind',
  HVAC_AC: 'hvac'
};

export function renderStationCard(station, t) {
  const icon = svgIcon(ASSET_ICONS[station.assetType] || 'evCharger', 18);
  const secClass =
    station.securityState === 'ALARM'
      ? 'is-alarm'
      : station.securityState === 'WARNING'
      ? 'is-warning'
      : '';
  const connBadgeClass =
    station.connectionStatus === 'ONLINE' ? 'badge-online' : 'badge-offline';
  const secBadgeClass =
    station.securityState === 'ALARM'
      ? 'badge-alarm'
      : station.securityState === 'WARNING'
      ? 'badge-warning'
      : 'badge-normal';

  const powerKw = Number(station.latestMetrics?.powerKw ?? 0).toFixed(1);
  const sec = station.latestSecurity || {};
  const socPct = Math.round(Number(sec.batterySocPct ?? station.latestMetrics?.socPct ?? 0));
  const acoustic = Number(sec.acousticHfDb ?? 0).toFixed(0);
  const loopOk = sec.cableLoopClosed !== false;

  return `
    <article class="station-card ${secClass}" data-open-station="${esc(station.id)}">
      <div class="station-card-head">
        <div>
          <h4 class="station-title">${icon} ${esc(station.name)}</h4>
          <div class="station-meta">
            ${esc(t(`type_${station.assetType}`))} · <strong>${esc(station.locationTag)}</strong>
          </div>
          <div class="station-meta">${esc(station.address)}</div>
        </div>
      </div>

      <div class="station-badges">
        <span class="badge ${connBadgeClass}">● ${esc(t(`status_${station.connectionStatus}`))}</span>
        <span class="badge ${secBadgeClass}">${esc(t(`sec_${station.securityState}`))}</span>
      </div>

      <div class="metrics-mini-grid">
        <div class="metric-mini">
          <span>Power</span>
          <strong>${powerKw} kW</strong>
        </div>
        <div class="metric-mini">
          <span>HF Noise / SoC</span>
          <strong>${acoustic} dB · ${socPct}%</strong>
        </div>
        <div class="metric-mini">
          <span>Cable Loop</span>
          <strong style="color:${loopOk ? 'var(--accent-emerald)' : 'var(--accent-red)'}">
            ${loopOk ? 'CLOSED' : 'OPEN!'}
          </strong>
        </div>
      </div>

      <div class="station-card-foot">
        <span>SN: ${esc(station.serialNumber)}</span>
        <span>${esc(t('lastPing'))}: ${esc(formatRelativeTime(station.lastHeartbeatAt, t('never')))}</span>
      </div>
    </article>
  `;
}

export function renderStationDetail(station, alerts, telemetryPoints, apiBase, t, isAdmin) {
  const icon = svgIcon(ASSET_ICONS[station.assetType] || 'evCharger', 20);
  const s = station.latestSecurity || {};
  const m = station.latestMetrics || {};
  const spectrum = Array.isArray(s.acousticSpectrum) && s.acousticSpectrum.length
    ? s.acousticSpectrum
    : [15, 14, 12, 10, 9, 8, 7, 6];
  const bandLabels = ['1k', '2k', '4k', '6k', '8k', '10k', '12k', '16k'];

  const connBadgeClass =
    station.connectionStatus === 'ONLINE' ? 'badge-online' : 'badge-offline';
  const secBadgeClass =
    station.securityState === 'ALARM'
      ? 'badge-alarm'
      : station.securityState === 'WARNING'
      ? 'badge-warning'
      : 'badge-normal';

  const curlSnippet = `curl -X POST "${apiBase}/api/v1/ingest/telemetry" \\
  -H "Content-Type: application/json" \\
  -H "X-Device-Key: ${station.deviceApiKey || station.deviceApiKeyPreview}" \\
  -d '{"metrics":{"powerKw":45.2,"voltageV":500},"security":{"acousticHfDb":39,"grinderMatchScore":3,"vibrationG":0.05,"cableLoopClosed":true}}'`;

  const stationAlertsHtml = alerts.length
    ? alerts.map((a) => renderAlertRow(a, station.name, t)).join('')
    : `<div class="station-meta">${esc(t('noData'))}</div>`;

  const historyRows = telemetryPoints.slice(0, 8).map((pt) => {
    const timeStr = new Date(pt.recordedAt).toLocaleTimeString();
    return `
      <tr>
        <td>${esc(timeStr)}</td>
        <td>${Number(pt.powerKw ?? 0).toFixed(1)} kW</td>
        <td>${Number(pt.security?.acousticHfDb ?? 0).toFixed(1)} dB</td>
        <td>${Number(pt.security?.grinderMatchScore ?? 0).toFixed(0)}%</td>
        <td>${Number(pt.security?.vibrationG ?? 0).toFixed(2)} G</td>
        <td>${pt.security?.cableLoopClosed === false ? `<span class="badge badge-alarm">${svgIcon('alertTriangle', 12)} OPEN</span>` : `<span class="badge badge-normal">${svgIcon('check', 12)} OK</span>`}</td>
      </tr>
    `;
  }).join('');

  return `
    <div class="panel">
      <div class="panel-head">
        <div>
          <button type="button" class="btn-secondary btn-sm" id="btn-back-dashboard">${esc(t('backToDash'))}</button>
          <h3 style="margin-top:10px;font-size:1.25rem;">${icon} ${esc(station.name)}</h3>
          <div class="station-meta">
            ${esc(station.model)} · SN: <code>${esc(station.serialNumber)}</code> · FW: ${esc(station.firmwareVersion)}
          </div>
          <div class="station-meta">${esc(station.locationTag)} — ${esc(station.address)}</div>
        </div>
        <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
          <span class="badge ${connBadgeClass}">● ${esc(t(`status_${station.connectionStatus}`))}</span>
          <span class="badge ${secBadgeClass}">${esc(t(`sec_${station.securityState}`))}</span>
          ${
            station.securityState !== 'NORMAL'
              ? `<button type="button" class="btn-primary btn-sm" id="btn-reset-alarm" data-station-id="${esc(station.id)}">${esc(t('resetAlarmBtn'))}</button>`
              : ''
          }
          <button type="button" class="btn-secondary btn-sm" data-edit-station="${esc(station.id)}">${esc(t('editBtn'))}</button>
        </div>
      </div>

      <div class="detail-split">
        <div>
          <h4 style="margin:0 0 10px;">${esc(t('sensorTitle'))}</h4>
          <div class="sensor-grid">
            <div class="sensor-tile ${s.acousticHfDb >= 85 ? 'danger' : s.acousticHfDb >= 72 ? 'warn' : ''}">
              <span>${esc(t('acousticLabel'))}</span>
              <strong>${Number(s.acousticHfDb ?? 0).toFixed(1)} dB</strong>
            </div>
            <div class="sensor-tile ${s.grinderMatchScore >= 75 ? 'danger' : s.grinderMatchScore >= 40 ? 'warn' : ''}">
              <span>${esc(t('grinderLabel'))}</span>
              <strong>${Number(s.grinderMatchScore ?? 0).toFixed(0)}%</strong>
            </div>
            <div class="sensor-tile ${s.vibrationG >= 1.5 ? 'danger' : s.vibrationG >= 0.65 ? 'warn' : ''}">
              <span>${esc(t('vibrationLabel'))}</span>
              <strong>${Number(s.vibrationG ?? 0).toFixed(2)} G</strong>
            </div>
            <div class="sensor-tile ${s.tiltDeg >= 4 ? 'warn' : ''}">
              <span>${esc(t('tiltLabel'))}</span>
              <strong>${Number(s.tiltDeg ?? 0).toFixed(1)}°</strong>
            </div>
            <div class="sensor-tile ${s.cableLoopClosed === false ? 'danger' : ''}">
              <span>${esc(t('cableLoopLabel'))}</span>
              <strong>${s.cableLoopClosed === false ? esc(t('cableBroken')) : esc(t('cableClosed'))}</strong>
            </div>
            <div class="sensor-tile ${s.doorTamperOpen ? 'danger' : ''}">
              <span>${esc(t('doorTamperLabel'))}</span>
              <strong>${s.doorTamperOpen ? esc(t('doorBreached')) : esc(t('doorSecure'))}</strong>
            </div>
            <div class="sensor-tile ${s.hydraulicShock ? 'danger' : ''}">
              <span>${esc(t('hydraulicLabel'))}</span>
              <strong>${s.hydraulicShock ? esc(t('hydraulicHit')) : esc(t('hydraulicOk'))}</strong>
            </div>
            <div class="sensor-tile">
              <span>${esc(t('batteryLabel'))}</span>
              <strong>${Math.round(Number(s.batterySocPct ?? 0))}% · ${Number(s.supplyVoltageV ?? m.voltageV ?? 0)} V</strong>
            </div>
            <div class="sensor-tile">
              <span>${esc(t('rssiLabel'))}</span>
              <strong>${Number(s.rssiDbm ?? -60)} dBm (${esc(s.networkType || '4G_LTE')})</strong>
            </div>
          </div>

          <div class="spectrum-wrap">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <strong style="font-size:0.82rem;">${esc(t('spectrumTitle'))}</strong>
              <span style="font-size:0.74rem;color:var(--text-muted);">Power: ${Number(m.powerKw ?? 0).toFixed(1)} kW</span>
            </div>
            <div class="spectrum-bars">
              ${spectrum
                .slice(0, 8)
                .map((val, idx) => {
                  const pct = Math.max(6, Math.min(100, Number(val)));
                  const barCls = pct >= 78 ? 'alarm' : pct >= 55 ? 'warn' : '';
                  return `
                    <div class="spectrum-col">
                      <div class="spectrum-bar ${barCls}" style="height:${pct}%"></div>
                      <small>${bandLabels[idx] || idx}</small>
                    </div>
                  `;
                })
                .join('')}
            </div>
          </div>
        </div>

        <div style="display:flex;flex-direction:column;gap:14px;">
          <div class="panel" style="padding:14px;background:var(--bg-elevated);">
            <h4 style="margin:0 0 10px;">${esc(t('simTitle'))}</h4>
            <div class="sim-buttons">
              <button type="button" class="btn-secondary btn-sm" data-sim-scenario="NORMAL" data-station-id="${esc(station.id)}">${svgIcon('check', 14)} ${esc(t('simNormal'))}</button>
              <button type="button" class="btn-warning btn-sm" data-sim-scenario="WARNING_NOISE" data-station-id="${esc(station.id)}">${svgIcon('alertTriangle', 14)} ${esc(t('simWarning'))}</button>
              <button type="button" class="btn-danger btn-sm" data-sim-scenario="ALARM_DOOR_TAMPER" data-station-id="${esc(station.id)}">${svgIcon('lock', 14)} ${esc(t('simDoor'))}</button>
              <button type="button" class="btn-danger btn-sm" data-sim-scenario="ALARM_GRINDER_CUT" data-station-id="${esc(station.id)}">${svgIcon('shieldAlert', 14)} ${esc(t('simGrinder'))}</button>
            </div>
          </div>

          <div class="panel" style="padding:14px;background:var(--bg-elevated);">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
              <h4 style="margin:0;">${esc(t('esp32Title'))}</h4>
              <button type="button" class="btn-secondary btn-sm" id="btn-copy-device-key" data-copy-key="${esc(station.deviceApiKey || '')}">${esc(t('copyKeyBtn'))}</button>
            </div>
            <div class="station-meta" style="margin-top:6px;">
              Device Key: <code>${esc(station.deviceApiKey || station.deviceApiKeyPreview)}</code>
            </div>
            <pre class="code-box">${esc(curlSnippet)}</pre>
          </div>
        </div>
      </div>
    </div>

    <div class="detail-split">
      <div class="panel">
        <div class="panel-head"><h3>${esc(t('navAlerts'))}</h3></div>
        <div class="alert-list">${stationAlertsHtml}</div>
      </div>

      <div class="panel">
        <div class="panel-head"><h3>Recent Telemetry Stream</h3></div>
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Time</th>
                <th>Power</th>
                <th>Acoustic</th>
                <th>Grinder</th>
                <th>Vib</th>
                <th>Loop</th>
              </tr>
            </thead>
            <tbody>${historyRows || `<tr><td colspan="6">${esc(t('noData'))}</td></tr>`}</tbody>
          </table>
        </div>
      </div>
    </div>
  `;
}

export function renderKpiSparkline(values = [40, 52, 48, 66, 74, 69, 84, 92], color = 'var(--accent-cyan)') {
  const safeVals = values.length ? values : [40, 60, 80];
  const max = Math.max(...safeVals, 1);
  const bars = safeVals
    .map((val, i) => {
      const h = Math.max(4, Math.round((val / max) * 26));
      const x = i * 7 + 1;
      const y = 28 - h;
      const opacity = i >= safeVals.length - 2 ? '0.95' : '0.45';
      return `<rect x="${x}" y="${y}" width="4.5" height="${h}" rx="1.5" fill="${color}" fill-opacity="${opacity}" />`;
    })
    .join('');
  return `<svg class="kpi-sparkline" viewBox="0 0 ${safeVals.length * 7 + 2} 30" width="${safeVals.length * 7 + 2}" height="30" aria-hidden="true">${bars}</svg>`;
}

export function renderFleetDigitalTwinMap(stations = [], selectedId = null, t = (k) => k) {
  if (!stations.length) return '';

  const visible = stations.slice(0, 5);
  const focusStation = stations.find((s) => s.id === selectedId) || visible[0];
  const nodePositions = [
    { x: 105, y: 82 },
    { x: 265, y: 66 },
    { x: 430, y: 92 },
    { x: 170, y: 185 },
    { x: 370, y: 192 }
  ];
  const hubX = 270;
  const hubY = 132;

  const linksSvg = visible
    .map((st, idx) => {
      const pos = nodePositions[idx];
      const flowCls =
        st.securityState === 'ALARM'
          ? 'twin-bus-flow is-alarm'
          : st.securityState === 'WARNING'
          ? 'twin-bus-flow is-warning'
          : 'twin-bus-flow';
      return `
        <path d="M ${hubX} ${hubY} L ${pos.x} ${pos.y}" class="twin-bus-line" />
        <path d="M ${hubX} ${hubY} L ${pos.x} ${pos.y}" class="${flowCls}" />
      `;
    })
    .join('');

  const nodesSvg = visible
    .map((st, idx) => {
      const pos = nodePositions[idx];
      const isFocused = st.id === focusStation.id;
      const stroke =
        st.securityState === 'ALARM'
          ? 'var(--accent-red)'
          : st.securityState === 'WARNING'
          ? 'var(--accent-amber)'
          : isFocused
          ? 'var(--accent-orange)'
          : 'var(--accent-cyan)';
      const pwr = Number(st.latestMetrics?.powerKw ?? 0).toFixed(1);
      return `
        <g style="cursor:pointer;" data-twin-select="${esc(st.id)}">
          <polygon points="${pos.x},${pos.y - 20} ${pos.x + 34},${pos.y - 5} ${pos.x},${pos.y + 10} ${pos.x - 34},${pos.y - 5}"
            fill="var(--bg-surface-strong)" stroke="${stroke}" stroke-width="${isFocused ? 2.2 : 1.4}" />
          <circle cx="${pos.x + 22}" cy="${pos.y - 6}" r="3.5" fill="${st.connectionStatus === 'ONLINE' ? 'var(--accent-emerald)' : 'var(--text-muted)'}" />
          <text x="${pos.x}" y="${pos.y + 24}" text-anchor="middle" fill="var(--text-primary)" font-size="10.5" font-weight="700">${esc(st.serialNumber)}</text>
          <text x="${pos.x}" y="${pos.y + 36}" text-anchor="middle" fill="var(--text-muted)" font-size="9.5">${pwr} kW · ${esc(st.securityState)}</text>
        </g>
      `;
    })
    .join('');

  const fMetrics = focusStation.latestMetrics || {};
  const fSec = focusStation.latestSecurity || {};
  const fIcon = svgIcon(ASSET_ICONS[focusStation.assetType] || 'evCharger', 18);

  const curvePowers = visible.map((s) => Number(s.latestMetrics?.powerKw ?? 10));
  while (curvePowers.length < 6) curvePowers.push(Math.max(8, (curvePowers[0] || 20) * 0.65));
  const maxP = Math.max(...curvePowers, 20);
  const pts = curvePowers.map((v, i) => {
    const x = Math.round((i / (curvePowers.length - 1)) * 320) + 10;
    const y = 115 - Math.round((v / maxP) * 90);
    return `${x},${y}`;
  });
  const linePath = `M ${pts.join(' L ')}`;
  const areaPath = `${linePath} L 330,122 L 10,122 Z`;

  const utilRows = visible
    .map((st) => {
      const soc = Math.max(8, Math.min(100, Math.round(Number(st.latestSecurity?.batterySocPct ?? st.latestMetrics?.socPct ?? 72))));
      const barCls = st.securityState === 'ALARM' ? 'is-alarm' : st.connectionStatus === 'ONLINE' ? 'is-ok' : '';
      return `
        <div>
          <div class="util-bar-item-head">
            <span>${esc(st.name)} <small style="color:var(--text-muted);">(${esc(st.locationTag)})</small></span>
            <span>${soc}% SoC · ${esc(st.securityState)}</span>
          </div>
          <div class="util-bar-track">
            <div class="util-bar-fill ${barCls}" style="width:${soc}%;"></div>
          </div>
        </div>
      `;
    })
    .join('');

  return `
    <section class="panel twin-map-panel">
      <div class="panel-head" style="margin-bottom:0;">
        <h3>${svgIcon('activity', 17)} Live Fleet Digital-Twin Topology</h3>
        <span class="badge badge-normal">${visible.length} Active Nodes Mapped</span>
      </div>

      <div class="twin-map-grid">
        <div class="twin-map-canvas">
          <svg class="twin-map-svg" viewBox="0 0 540 245" role="img" aria-label="Fleet Isometric Digital Twin">
            ${linksSvg}
            <g>
              <polygon points="${hubX},${hubY - 22} ${hubX + 42},${hubY - 4} ${hubX},${hubY + 14} ${hubX - 42},${hubY - 4}"
                fill="var(--bg-surface-strong)" stroke="var(--accent-emerald)" stroke-width="1.8" />
              <text x="${hubX}" y="${hubY + 2}" text-anchor="middle" fill="var(--text-primary)" font-size="10" font-weight="800">SCADA BUS</text>
            </g>
            ${nodesSvg}
          </svg>
        </div>

        <div class="twin-callout-box">
          <div>
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px;">
              <strong style="display:flex;align-items:center;gap:6px;font-size:0.92rem;">${fIcon} ${esc(focusStation.name)}</strong>
              <span class="badge ${focusStation.securityState === 'ALARM' ? 'badge-alarm' : focusStation.securityState === 'WARNING' ? 'badge-warning' : 'badge-normal'}">${esc(focusStation.securityState)}</span>
            </div>
            <div class="station-meta">${esc(focusStation.model)} · ${esc(focusStation.locationTag)}</div>
            <div class="metrics-mini-grid" style="margin-top:12px;">
              <div class="metric-mini"><span>Power</span><strong>${Number(fMetrics.powerKw ?? 0).toFixed(1)} kW</strong></div>
              <div class="metric-mini"><span>Acoustic</span><strong>${Number(fSec.acousticHfDb ?? 0).toFixed(0)} dB</strong></div>
              <div class="metric-mini"><span>SoC</span><strong>${Math.round(Number(fSec.batterySocPct ?? fMetrics.socPct ?? 0))}%</strong></div>
            </div>
          </div>
          <button type="button" class="btn-primary btn-sm" data-open-station="${esc(focusStation.id)}">
            ${svgIcon('terminal', 14)} Inspect Asset Telemetry
          </button>
        </div>
      </div>

      <div class="analytics-split">
        <div class="callout-inner" style="padding:12px 14px;border-radius:10px;background:var(--bg-elevated);border:1px solid var(--border-subtle);">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <strong style="font-size:0.84rem;">Fleet Load Curve (kW)</strong>
            <span class="badge badge-online">LIVE STREAM</span>
          </div>
          <div class="area-chart-wrap">
            <svg viewBox="0 0 340 130" preserveAspectRatio="none" aria-hidden="true">
              <defs>
                <linearGradient id="portalAreaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stop-color="var(--accent-orange)" stop-opacity="0.34" />
                  <stop offset="100%" stop-color="var(--accent-orange)" stop-opacity="0.02" />
                </linearGradient>
              </defs>
              <path d="${areaPath}" fill="url(#portalAreaGrad)" />
              <path d="${linePath}" fill="none" stroke="var(--accent-orange)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </div>
        </div>

        <div class="callout-inner" style="padding:12px 14px;border-radius:10px;background:var(--bg-elevated);border:1px solid var(--border-subtle);">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <strong style="font-size:0.84rem;">Storage &amp; Loop Integrity</strong>
            <span style="font-size:0.72rem;color:var(--text-muted);">${visible.length} Assets</span>
          </div>
          <div class="util-bars-list">${utilRows}</div>
        </div>
      </div>
    </section>
  `;
}

export function renderAlertRow(alert, stationName, t) {
  const sevClass = alert.severity === 'ALARM' ? 'badge-alarm' : 'badge-warning';
  return `
    <div class="alert-row ${esc(alert.severity)}">
      <div style="min-width:220px;flex:1;">
        <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:4px;">
          <span class="badge ${sevClass}">${esc(alert.severity)}</span>
          <span class="badge badge-normal">${esc(alert.status)}</span>
          <strong>${esc(stationName || alert.stationId)}</strong>
        </div>
        <div style="font-weight:700;font-size:0.88rem;">${esc(alert.title)}</div>
        <div class="station-meta">${esc(alert.message)}</div>
        <div class="station-meta" style="margin-top:4px;">${esc(new Date(alert.createdAt).toLocaleString())}</div>
      </div>
      <div style="display:flex;gap:6px;align-items:center;">
        ${
          alert.status === 'OPEN'
            ? `<button type="button" class="btn-warning btn-sm" data-ack-alert="${esc(alert.id)}">${esc(t('ackBtn'))}</button>`
            : ''
        }
        ${
          alert.status !== 'RESOLVED'
            ? `<button type="button" class="btn-primary btn-sm" data-resolve-alert="${esc(alert.id)}">${esc(t('resolveBtn'))}</button>`
            : ''
        }
      </div>
    </div>
  `;
}
