import { ApiClient } from './api-client.js';
import { createI18n, SUPPORTED_LANGS } from './i18n.js';
import { icon } from './icons.js';
import {
  ASSET_ICONS,
  esc,
  renderAlertRow,
  renderFleetDigitalTwinMap,
  renderKpiSparkline,
  renderStationCard,
  renderStationDetail
} from './ui-components.js';

const i18n = createI18n();
const api = new ApiClient();

const VALID_THEMES = ['white', 'light', 'dark'];
const THEME_META_COLORS = {
  white: '#ffffff',
  light: '#0f172a',
  dark: '#090e1a'
};

function resolveInitialTheme() {
  const saved = localStorage.getItem('scl_theme') || localStorage.getItem('scl_portal_theme');
  return VALID_THEMES.includes(saved) ? saved : 'light';
}

const state = {
  user: null,
  theme: resolveInitialTheme(),
  route: 'dashboard', // 'dashboard' | 'station' | 'locations' | 'alerts' | 'users'
  selectedStationId: null,
  twinFocusId: null,
  assetFilter: 'ALL',
  alertStatusFilter: 'ALL',
  stations: [],
  locations: [],
  alerts: [],
  users: [],
  stationTelemetry: [],
  realtimeConnected: false
};

function applyTheme(theme) {
  state.theme = VALID_THEMES.includes(theme) ? theme : 'light';
  document.documentElement.setAttribute('data-theme', state.theme);
  localStorage.setItem('scl_theme', state.theme);
  localStorage.setItem('scl_portal_theme', state.theme);
  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) {
    metaTheme.setAttribute('content', THEME_META_COLORS[state.theme]);
  }
}

function showToast(title, body, severity = 'INFO') {
  const stack = document.getElementById('toast-stack');
  if (!stack) return;
  const el = document.createElement('div');
  el.className = `toast ${severity}`;
  el.innerHTML = `<strong>${esc(title)}</strong><div style="margin-top:3px;color:var(--text-secondary)">${esc(body)}</div>`;
  stack.appendChild(el);
  setTimeout(() => el.remove(), 5500);
}

function openModal(title, bodyHtml, onMount) {
  const root = document.getElementById('modal-root');
  if (!root) return;
  root.classList.remove('hidden');
  root.innerHTML = `
    <div class="modal-backdrop" id="modal-backdrop">
      <div class="modal-card" role="dialog" aria-modal="true">
        <div class="panel-head" style="margin-bottom:14px;">
          <h3>${esc(title)}</h3>
          <button type="button" class="btn-secondary btn-sm" id="modal-close-btn" aria-label="Close">&times;</button>
        </div>
        <div id="modal-body">${bodyHtml}</div>
      </div>
    </div>
  `;
  const close = () => {
    root.classList.add('hidden');
    root.innerHTML = '';
  };
  document.getElementById('modal-close-btn')?.addEventListener('click', close);
  document.getElementById('modal-backdrop')?.addEventListener('click', (e) => {
    if (e.target.id === 'modal-backdrop') close();
  });
  onMount?.(close);
}

async function refreshData() {
  if (!state.user) return;
  const tasks = [api.listStations(), api.listLocations(), api.listAlerts()];
  if (state.user.role === 'ADMIN') {
    tasks.push(api.listUsers());
  }
  const [stRes, locRes, altRes, usrRes] = await Promise.all(tasks);
  state.stations = stRes.stations || [];
  state.locations = locRes.locations || [];
  state.alerts = altRes.alerts || [];
  if (usrRes) state.users = usrRes.users || [];

  if (state.route === 'station' && state.selectedStationId) {
    const telRes = await api.getStationTelemetry(state.selectedStationId, 25);
    state.stationTelemetry = telRes.points || [];
  }
}

function renderLangPills(activeLang) {
  return `
    <div class="lang-group">
      ${SUPPORTED_LANGS.map(
        (code) =>
          `<button type="button" class="lang-pill ${code === activeLang ? 'active' : ''}" data-set-lang="${code}">${code.toUpperCase()}</button>`
      ).join('')}
    </div>
  `;
}

function renderThemePills(activeTheme, t) {
  const opts = [
    { id: 'white', ico: 'sun', label: t('themeWhite') },
    { id: 'light', ico: 'contrast', label: t('themeLight') },
    { id: 'dark', ico: 'moon', label: t('themeDark') }
  ];
  return `
    <div class="theme-group" role="group" aria-label="${esc(t('themeToggle'))}">
      ${opts
        .map(
          (o) =>
            `<button type="button" class="theme-pill ${o.id === activeTheme ? 'active' : ''}" data-set-theme="${o.id}" aria-pressed="${o.id === activeTheme ? 'true' : 'false'}">${icon(o.ico, 13)}<span>${esc(o.label)}</span></button>`
        )
        .join('')}
    </div>
  `;
}

function renderLoginScreen(errorMsg = '', isNetworkErr = false) {
  const root = document.getElementById('app-root');
  const t = (k) => i18n.t(k);
  const isDemo = api.mode === 'demo';

  root.innerHTML = `
    <section class="login-screen">
      <div class="login-card">
        <div class="login-brand">
          <div class="brand-badge-icon">${icon('logo', 20)}</div>
          <div>
            <h1>${esc(t('brandName'))}</h1>
            <p>${esc(t('brandSub'))}</p>
          </div>
        </div>

        <div class="login-toolbar">
          ${renderLangPills(i18n.lang)}
          ${renderThemePills(state.theme, t)}
        </div>

        <div class="pill-tabs" style="margin-bottom:14px;">
          <button type="button" class="pill-tab ${isDemo ? 'active' : ''}" data-auth-mode="demo">${esc(t('modeDemoBtn'))}</button>
          <button type="button" class="pill-tab ${!isDemo ? 'active' : ''}" data-auth-mode="live">${esc(t('modeLiveBtn'))}</button>
        </div>

        <h2 style="margin:0 0 14px;font-size:1.05rem;">${esc(t('loginTitle'))}</h2>

        <form id="login-form">
          <div class="form-group">
            <label for="login-email">${esc(t('emailLabel'))}</label>
            <input class="form-control" id="login-email" type="email" required value="admin@smart-city-led.com" />
          </div>
          <div class="form-group">
            <label for="login-password">${esc(t('passwordLabel'))}</label>
            <input class="form-control" id="login-password" type="password" required value="Admin123!" />
          </div>
          ${
            !isDemo
              ? `<div class="form-group">
                  <label for="login-api-url">${esc(t('apiUrlLabel'))}</label>
                  <input class="form-control" id="login-api-url" type="url" required value="${esc(api.apiBase)}" />
                </div>`
              : ''
          }
          ${
            errorMsg
              ? `<div style="margin-bottom:12px;padding:10px;border-radius:10px;background:rgba(239,68,68,0.16);border:1px solid rgba(239,68,68,0.45);color:var(--accent-red);font-size:0.8rem;">
                  <div>${esc(isNetworkErr ? t('networkErrHint') : errorMsg)}</div>
                  ${
                    isNetworkErr
                      ? `<button type="button" class="btn-primary btn-sm" id="btn-switch-demo-err" style="margin-top:8px;">${esc(t('switchDemoBtn'))}</button>`
                      : ''
                  }
                </div>`
              : ''
          }
          <button type="submit" class="btn-primary" style="width:100%;padding:11px;">${esc(t('signInBtn'))}</button>
        </form>

        <div class="demo-box">
          <div class="demo-box-title">${esc(t('demoTitle'))}</div>
          <div class="demo-actions">
            <button type="button" class="btn-secondary btn-sm" id="btn-fill-admin">${esc(t('demoAdminBtn'))}</button>
            <button type="button" class="btn-secondary btn-sm" id="btn-fill-user">${esc(t('demoUserBtn'))}</button>
          </div>
        </div>
      </div>
    </section>
  `;

  root.querySelectorAll('[data-auth-mode]').forEach((b) => {
    b.addEventListener('click', () => {
      api.setMode(b.dataset.authMode);
      api.clearTokens();
      renderLoginScreen('');
    });
  });

  document.getElementById('btn-switch-demo-err')?.addEventListener('click', () => {
    api.setMode('demo');
    api.clearTokens();
    renderLoginScreen('');
  });

  root.querySelectorAll('[data-set-lang]').forEach((b) => {
    b.addEventListener('click', () => {
      i18n.setLang(b.dataset.setLang);
      renderLoginScreen(errorMsg, isNetworkErr);
    });
  });

  root.querySelectorAll('[data-set-theme]').forEach((b) => {
    b.addEventListener('click', () => {
      applyTheme(b.dataset.setTheme);
      renderLoginScreen(errorMsg, isNetworkErr);
    });
  });

  document.getElementById('btn-fill-admin')?.addEventListener('click', () => {
    document.getElementById('login-email').value = 'admin@smart-city-led.com';
    document.getElementById('login-password').value = 'Admin123!';
  });

  document.getElementById('btn-fill-user')?.addEventListener('click', () => {
    document.getElementById('login-email').value = 'owner@smart-city-led.com';
    document.getElementById('login-password').value = 'User123!';
  });

  document.getElementById('login-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('login-email').value.trim();
    const password = document.getElementById('login-password').value;
    const apiInput = document.getElementById('login-api-url');
    if (apiInput) {
      api.setApiBase(apiInput.value.trim());
    }

    try {
      const res = await api.login(email, password);
      api.setTokens(res.accessToken, res.refreshToken);
      state.user = res.user;
      if (res.user.preferredLang && SUPPORTED_LANGS.includes(res.user.preferredLang)) {
        if (!localStorage.getItem('scl_portal_lang')) {
          i18n.setLang(res.user.preferredLang);
        }
      }
      await refreshData();
      api.connectRealtime();
      renderApp();
    } catch (err) {
      renderLoginScreen(err.message || 'Login failed', err.code === 'NETWORK_UNREACHABLE');
    }
  });
}

function renderApp() {
  if (!state.user) {
    renderLoginScreen();
    return;
  }

  const root = document.getElementById('app-root');
  const t = (k) => i18n.t(k);
  const isAdmin = state.user.role === 'ADMIN';
  const openAlertsCount = state.alerts.filter((a) => a.status !== 'RESOLVED').length;

  const navItems = [
    { id: 'dashboard', icon: icon('dashboard', 16), label: t('navDashboard') },
    { id: 'locations', icon: icon('mapPin', 16), label: t('navLocations') },
    { id: 'alerts', icon: icon('shieldAlert', 16), label: t('navAlerts'), badge: openAlertsCount },
    ...(isAdmin ? [{ id: 'users', icon: icon('users', 16), label: t('navAdminUsers') }] : [])
  ];

  root.innerHTML = `
    <div class="app-shell">
      <aside class="sidebar">
        <div class="sidebar-top">
          <div class="login-brand" style="margin-bottom:0;">
            <div class="brand-badge-icon">${icon('logo', 20)}</div>
            <div>
              <h1 style="font-size:1rem;">${esc(t('brandName'))}</h1>
              <p style="font-size:0.65rem;">${esc(t('brandSub'))}</p>
            </div>
          </div>

          <nav class="nav-list">
            ${navItems
              .map(
                (item) => `
              <button type="button" class="nav-item ${state.route === item.id || (state.route === 'station' && item.id === 'dashboard') ? 'active' : ''}" data-nav="${item.id}">
                <span class="nav-item-left">${item.icon} ${esc(item.label)}</span>
                ${item.badge ? `<span class="nav-count">${item.badge}</span>` : ''}
              </button>
            `
              )
              .join('')}
          </nav>
        </div>

        <div class="sidebar-footer">
          <div class="user-chip">
            <strong>${esc(state.user.fullName)}</strong>
            <span>${esc(state.user.email)} · <span class="badge badge-role">${esc(state.user.role)}</span></span>
          </div>
          <a href="../index.html" class="btn-secondary btn-sm">${icon('arrowLeft', 14)} ${esc(t('backToSite'))}</a>
          <button type="button" class="btn-secondary btn-sm" id="btn-logout-sidebar">${icon('logout', 14)} ${esc(t('logout'))}</button>
        </div>
      </aside>

      <div class="main-area">
        <header class="topbar">
          <div class="topbar-title-group">
            <h2>${esc(navItems.find((n) => n.id === state.route)?.label || t('navDashboard'))}</h2>
            <p>${api.mode === 'demo' ? `${icon('beaker', 14)} ${esc(t('demoModeBadge'))}` : `API: ${esc(api.apiBase)}`}</p>
          </div>

          <div class="topbar-actions">
            ${
              api.mode === 'demo'
                ? `<button type="button" class="btn-secondary btn-sm" id="btn-reset-demo">${icon('refresh', 14)} ${esc(t('resetDemoBtn'))}</button>`
                : ''
            }
            <div class="realtime-pill ${state.realtimeConnected ? 'connected' : ''}" id="rt-status-pill">
              <span class="rt-dot"></span>
              <span>${esc(state.realtimeConnected ? t('rtConnected') : t('rtFallback'))}</span>
            </div>
            ${renderLangPills(i18n.lang)}
            ${renderThemePills(state.theme, t)}
          </div>
        </header>

        <main class="view-container" id="main-view"></main>
      </div>
    </div>

    <nav class="mobile-bottom-nav">
      ${navItems
        .map(
          (item) => `
        <button type="button" class="mobile-nav-btn ${state.route === item.id ? 'active' : ''}" data-nav="${item.id}">
          <span class="nav-item-icon">${item.icon}</span>
          <span>${esc(item.label)}</span>
        </button>
      `
        )
        .join('')}
    </nav>
  `;

  root.querySelectorAll('[data-nav]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.route = btn.dataset.nav;
      if (state.route !== 'station') state.selectedStationId = null;
      renderApp();
    });
  });

  root.querySelectorAll('[data-set-lang]').forEach((b) => {
    b.addEventListener('click', () => {
      i18n.setLang(b.dataset.setLang);
      renderApp();
    });
  });

  root.querySelectorAll('[data-set-theme]').forEach((b) => {
    b.addEventListener('click', () => {
      applyTheme(b.dataset.setTheme);
      renderApp();
    });
  });

  document.getElementById('btn-logout-sidebar')?.addEventListener('click', async () => {
    await api.logout();
    state.user = null;
    renderLoginScreen();
  });

  document.getElementById('btn-reset-demo')?.addEventListener('click', async () => {
    api.resetDemo();
    await refreshData();
    renderApp();
    showToast(t('demoModeBadge'), t('resetDemoBtn'), 'INFO');
  });

  renderCurrentView();
}

function renderCurrentView() {
  const container = document.getElementById('main-view');
  if (!container) return;
  const t = (k) => i18n.t(k);
  const isAdmin = state.user.role === 'ADMIN';

  if (state.route === 'station' && state.selectedStationId) {
    const station = state.stations.find((s) => s.id === state.selectedStationId);
    if (!station) {
      state.route = 'dashboard';
      renderCurrentView();
      return;
    }
    const stationAlerts = state.alerts.filter((a) => a.stationId === station.id);
    container.innerHTML = renderStationDetail(
      station,
      stationAlerts,
      state.stationTelemetry,
      api.apiBase,
      t,
      isAdmin
    );
    bindStationDetailEvents(container, station);
    return;
  }

  if (state.route === 'locations') {
    renderLocationsView(container, t, isAdmin);
    return;
  }

  if (state.route === 'alerts') {
    renderAlertsView(container, t);
    return;
  }

  if (state.route === 'users' && isAdmin) {
    renderAdminUsersView(container, t);
    return;
  }

  // Default: Dashboard View
  const totalCount = state.stations.length;
  const onlineCount = state.stations.filter((s) => s.connectionStatus === 'ONLINE').length;
  const alertCount = state.stations.filter((s) => s.securityState !== 'NORMAL').length;
  const totalPowerKw = state.stations.reduce(
    (sum, s) => sum + Number(s.latestMetrics?.powerKw ?? 0),
    0
  );

  const assetTypes = ['ALL', 'EV_CHARGER_ALARM', 'SOLAR_PV', 'SMART_PARKING', 'WIND_TURBINE', 'HVAC_AC'];
  const filteredStations =
    state.assetFilter === 'ALL'
      ? state.stations
      : state.stations.filter((s) => s.assetType === state.assetFilter);

  container.innerHTML = `
    <section class="kpi-grid">
      <div class="kpi-card">
        <div class="kpi-head-row">
          <div>
            <div class="kpi-label">${esc(t('kpiTotal'))}</div>
            <div class="kpi-val">${totalCount}</div>
          </div>
          ${renderKpiSparkline([2, 3, 3, 4, 4, 5, Math.max(1, totalCount), Math.max(1, totalCount)], 'var(--accent-cyan)')}
        </div>
        <div class="kpi-sub">${state.locations.length} ${esc(t('locationsTitle'))}</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-head-row">
          <div>
            <div class="kpi-label">${esc(t('kpiOnline'))}</div>
            <div class="kpi-val" style="color:var(--accent-emerald)">${onlineCount} / ${totalCount}</div>
          </div>
          ${renderKpiSparkline([60, 75, 80, 90, 88, 95, 98, totalCount ? Math.round((onlineCount / totalCount) * 100) : 100], 'var(--accent-emerald)')}
        </div>
        <div class="kpi-sub">Heartbeat Watchdog</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-head-row">
          <div>
            <div class="kpi-label">${esc(t('kpiAlerts'))}</div>
            <div class="kpi-val" style="color:${alertCount > 0 ? 'var(--accent-red)' : 'var(--accent-cyan)'}">${alertCount}</div>
          </div>
          ${renderKpiSparkline([1, 2, 1, 0, 1, 2, alertCount + 1, alertCount], alertCount > 0 ? 'var(--accent-red)' : 'var(--accent-cyan)')}
        </div>
        <div class="kpi-sub">${state.alerts.filter((a) => a.status === 'OPEN').length} OPEN</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-head-row">
          <div>
            <div class="kpi-label">${esc(t('kpiPower'))}</div>
            <div class="kpi-val" style="color:var(--accent-orange)">${totalPowerKw.toFixed(1)} kW</div>
          </div>
          ${renderKpiSparkline([24, 38, 45, 52, 64, 58, 72, Math.max(12, Math.round(totalPowerKw))], 'var(--accent-orange)')}
        </div>
        <div class="kpi-sub">Smart-City-Led Live</div>
      </div>
    </section>

    ${renderFleetDigitalTwinMap(filteredStations, state.twinFocusId, t)}

    <div class="filter-bar">
      <div class="pill-tabs">
        ${assetTypes
          .map((type) => {
            const iconHtml = type === 'ALL' ? '' : `${icon(ASSET_ICONS[type] || 'evCharger', 14)} `;
            const label = type === 'ALL' ? t('filterAll') : t(`type_${type}`);
            return `<button type="button" class="pill-tab ${state.assetFilter === type ? 'active' : ''}" data-filter-type="${type}">${iconHtml}${esc(label)}</button>`;
          })
          .join('')}
      </div>
      <button type="button" class="btn-primary btn-sm" id="btn-dash-add-station">${esc(t('addStationBtn'))}</button>
    </div>

    <section class="cards-grid">
      ${
        filteredStations.length
          ? filteredStations.map((st) => renderStationCard(st, t)).join('')
          : `<div class="panel">${esc(t('noData'))}</div>`
      }
    </section>
  `;

  container.querySelectorAll('[data-filter-type]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.assetFilter = btn.dataset.filterType;
      renderCurrentView();
    });
  });

  container.querySelectorAll('[data-twin-select]').forEach((nodeEl) => {
    nodeEl.addEventListener('click', () => {
      state.twinFocusId = nodeEl.dataset.twinSelect;
      renderCurrentView();
    });
  });

  container.querySelectorAll('[data-open-station]').forEach((card) => {
    card.addEventListener('click', async () => {
      state.selectedStationId = card.dataset.openStation;
      state.route = 'station';
      const telRes = await api.getStationTelemetry(state.selectedStationId, 25);
      state.stationTelemetry = telRes.points || [];
      renderApp();
    });
  });

  document.getElementById('btn-dash-add-station')?.addEventListener('click', () => {
    openStationModal();
  });
}

function bindStationDetailEvents(container, station) {
  document.getElementById('btn-back-dashboard')?.addEventListener('click', () => {
    state.route = 'dashboard';
    state.selectedStationId = null;
    renderApp();
  });

  document.getElementById('btn-reset-alarm')?.addEventListener('click', async () => {
    await api.resetStationAlarm(station.id);
    await refreshData();
    renderCurrentView();
    showToast('Alarm Reset', `${station.name} restored to NORMAL.`, 'INFO');
  });

  container.querySelectorAll('[data-edit-station]').forEach((btn) => {
    btn.addEventListener('click', () => openStationModal(station));
  });

  container.querySelectorAll('[data-sim-scenario]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const scenario = btn.dataset.simScenario;
      await api.simulateStation(station.id, scenario);
      await refreshData();
      renderCurrentView();
    });
  });

  document.getElementById('btn-copy-device-key')?.addEventListener('click', async (e) => {
    const key = e.currentTarget.dataset.copyKey;
    if (key && navigator.clipboard) {
      await navigator.clipboard.writeText(key);
      showToast('Copied', 'Device API key copied to clipboard.');
    }
  });

  bindAlertActionButtons(container);
}

function bindAlertActionButtons(container) {
  container.querySelectorAll('[data-ack-alert]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      await api.acknowledgeAlert(btn.dataset.ackAlert);
      await refreshData();
      renderApp();
    });
  });

  container.querySelectorAll('[data-resolve-alert]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      await api.resolveAlert(btn.dataset.resolveAlert);
      await refreshData();
      renderApp();
    });
  });
}

function renderLocationsView(container, t, isAdmin) {
  container.innerHTML = `
    <div class="panel">
      <div class="panel-head">
        <h3>${esc(t('locationsTitle'))}</h3>
        <button type="button" class="btn-primary btn-sm" id="btn-add-location">${esc(t('addLocationBtn'))}</button>
      </div>
      <div class="cards-grid">
        ${
          state.locations.length
            ? state.locations
                .map(
                  (loc) => `
            <div class="station-card" style="cursor:default;">
              <div class="station-card-head">
                <div>
                  <h4 class="station-title">${icon('mapPin', 16)} ${esc(loc.name)}</h4>
                  <div class="station-meta"><span class="badge badge-normal">${esc(loc.tag)}</span></div>
                  <div class="station-meta" style="margin-top:6px;">${esc(loc.address)}</div>
                </div>
              </div>
              <div class="station-card-foot">
                <button type="button" class="btn-secondary btn-sm" data-edit-loc="${esc(loc.id)}">${esc(t('editBtn'))}</button>
                <button type="button" class="btn-danger btn-sm" data-del-loc="${esc(loc.id)}">${esc(t('deleteBtn'))}</button>
              </div>
            </div>
          `
                )
                .join('')
            : `<div class="station-meta">${esc(t('noData'))}</div>`
        }
      </div>
    </div>

    <div class="panel">
      <div class="panel-head">
        <h3>${esc(t('stationsTitle'))}</h3>
        <button type="button" class="btn-primary btn-sm" id="btn-add-station-2">${esc(t('addStationBtn'))}</button>
      </div>
      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>${esc(t('nameLabel'))}</th>
              <th>${esc(t('assetTypeLabel'))}</th>
              <th>${esc(t('locationLabel'))}</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            ${state.stations
              .map(
                (st) => `
              <tr>
                <td><strong>${esc(st.name)}</strong><br><small style="color:var(--text-muted)">${esc(st.serialNumber)}</small></td>
                <td>${esc(t(`type_${st.assetType}`))}</td>
                <td>${esc(st.locationTag)} — ${esc(st.address)}</td>
                <td>
                  <span class="badge ${st.connectionStatus === 'ONLINE' ? 'badge-online' : 'badge-offline'}">${esc(st.connectionStatus)}</span>
                  <span class="badge ${st.securityState === 'ALARM' ? 'badge-alarm' : st.securityState === 'WARNING' ? 'badge-warning' : 'badge-normal'}">${esc(st.securityState)}</span>
                </td>
                <td style="white-space:nowrap;">
                  <button type="button" class="btn-secondary btn-sm" data-edit-st="${esc(st.id)}">${esc(t('editBtn'))}</button>
                  <button type="button" class="btn-danger btn-sm" data-del-st="${esc(st.id)}">${esc(t('deleteBtn'))}</button>
                </td>
              </tr>
            `
              )
              .join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;

  document.getElementById('btn-add-location')?.addEventListener('click', () => openLocationModal());
  document.getElementById('btn-add-station-2')?.addEventListener('click', () => openStationModal());

  container.querySelectorAll('[data-edit-loc]').forEach((b) => {
    b.addEventListener('click', () => {
      const loc = state.locations.find((l) => l.id === b.dataset.editLoc);
      if (loc) openLocationModal(loc);
    });
  });

  container.querySelectorAll('[data-del-loc]').forEach((b) => {
    b.addEventListener('click', async () => {
      await api.deleteLocation(b.dataset.delLoc);
      await refreshData();
      renderApp();
    });
  });

  container.querySelectorAll('[data-edit-st]').forEach((b) => {
    b.addEventListener('click', () => {
      const st = state.stations.find((s) => s.id === b.dataset.editSt);
      if (st) openStationModal(st);
    });
  });

  container.querySelectorAll('[data-del-st]').forEach((b) => {
    b.addEventListener('click', async () => {
      await api.deleteStation(b.dataset.delSt);
      await refreshData();
      renderApp();
    });
  });
}

function renderAlertsView(container, t) {
  const statuses = ['ALL', 'OPEN', 'ACKNOWLEDGED', 'RESOLVED'];
  const filtered =
    state.alertStatusFilter === 'ALL'
      ? state.alerts
      : state.alerts.filter((a) => a.status === state.alertStatusFilter);

  const stationNameMap = new Map(state.stations.map((s) => [s.id, s.name]));

  container.innerHTML = `
    <div class="panel">
      <div class="panel-head">
        <h3>${esc(t('navAlerts'))}</h3>
        <div class="pill-tabs">
          ${statuses
            .map(
              (st) =>
                `<button type="button" class="pill-tab ${state.alertStatusFilter === st ? 'active' : ''}" data-alert-filter="${st}">${esc(st)}</button>`
            )
            .join('')}
        </div>
      </div>
      <div class="alert-list">
        ${
          filtered.length
            ? filtered.map((a) => renderAlertRow(a, stationNameMap.get(a.stationId), t)).join('')
            : `<div class="station-meta">${esc(t('noData'))}</div>`
        }
      </div>
    </div>
  `;

  container.querySelectorAll('[data-alert-filter]').forEach((b) => {
    b.addEventListener('click', () => {
      state.alertStatusFilter = b.dataset.alertFilter;
      renderCurrentView();
    });
  });

  bindAlertActionButtons(container);
}

function renderAdminUsersView(container, t) {
  container.innerHTML = `
    <div class="panel">
      <div class="panel-head">
        <h3>${esc(t('usersTitle'))}</h3>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button type="button" class="btn-secondary btn-sm" id="btn-admin-assign-station">${esc(t('addStationBtn'))}</button>
          <button type="button" class="btn-primary btn-sm" id="btn-admin-add-user">${esc(t('addUserBtn'))}</button>
        </div>
      </div>
      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>${esc(t('fullNameLabel'))}</th>
              <th>${esc(t('emailLabel'))}</th>
              <th>${esc(t('roleLabel'))}</th>
              <th>Status</th>
              <th>Stations</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            ${state.users
              .map((u) => {
                const count = state.stations.filter((s) => s.ownerId === u.id).length;
                return `
                  <tr>
                    <td><strong>${esc(u.fullName)}</strong></td>
                    <td>${esc(u.email)}</td>
                    <td><span class="badge badge-role">${esc(u.role)}</span></td>
                    <td><span class="badge ${u.isActive ? 'badge-online' : 'badge-offline'}">${u.isActive ? esc(t('activeLabel')) : esc(t('disabledLabel'))}</span></td>
                    <td>${count}</td>
                    <td style="white-space:nowrap;">
                      <button type="button" class="btn-secondary btn-sm" data-toggle-active="${esc(u.id)}">${u.isActive ? 'Disable' : 'Enable'}</button>
                      ${
                        u.id !== state.user.id
                          ? `<button type="button" class="btn-danger btn-sm" data-del-user="${esc(u.id)}">${esc(t('deleteBtn'))}</button>`
                          : ''
                      }
                    </td>
                  </tr>
                `;
              })
              .join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;

  document.getElementById('btn-admin-add-user')?.addEventListener('click', () => openUserModal());
  document.getElementById('btn-admin-assign-station')?.addEventListener('click', () => openStationModal());

  container.querySelectorAll('[data-toggle-active]').forEach((b) => {
    b.addEventListener('click', async () => {
      const target = state.users.find((u) => u.id === b.dataset.toggleActive);
      if (!target) return;
      await api.updateUser(target.id, { isActive: !target.isActive });
      await refreshData();
      renderCurrentView();
    });
  });

  container.querySelectorAll('[data-del-user]').forEach((b) => {
    b.addEventListener('click', async () => {
      await api.deleteUser(b.dataset.delUser);
      await refreshData();
      renderCurrentView();
    });
  });
}

function openLocationModal(existing = null) {
  const t = (k) => i18n.t(k);
  const isAdmin = state.user.role === 'ADMIN';
  const ownerOptions = isAdmin
    ? `<div class="form-group">
        <label>${esc(t('assignOwnerLabel'))}</label>
        <select class="form-control" id="m-loc-owner">
          ${state.users.map((u) => `<option value="${esc(u.id)}" ${(existing?.ownerId || state.user.id) === u.id ? 'selected' : ''}>${esc(u.fullName)} (${esc(u.email)})</option>`).join('')}
        </select>
      </div>`
    : '';

  openModal(
    existing ? `${t('editBtn')} ${t('locationLabel')}` : t('addLocationBtn'),
    `
      <form id="modal-loc-form">
        ${ownerOptions}
        <div class="form-group">
          <label>${esc(t('nameLabel'))}</label>
          <input class="form-control" id="m-loc-name" required value="${esc(existing?.name || '')}" />
        </div>
        <div class="form-group">
          <label>${esc(t('tagLabel'))}</label>
          <input class="form-control" id="m-loc-tag" required value="${esc(existing?.tag || 'Home')}" />
        </div>
        <div class="form-group">
          <label>${esc(t('addressLabel'))}</label>
          <input class="form-control" id="m-loc-addr" required value="${esc(existing?.address || '')}" />
        </div>
        <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:14px;">
          <button type="submit" class="btn-primary">${esc(t('saveBtn'))}</button>
        </div>
      </form>
    `,
    (close) => {
      document.getElementById('modal-loc-form')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const payload = {
          ...(isAdmin ? { ownerId: document.getElementById('m-loc-owner').value } : {}),
          name: document.getElementById('m-loc-name').value.trim(),
          tag: document.getElementById('m-loc-tag').value.trim(),
          address: document.getElementById('m-loc-addr').value.trim()
        };
        if (existing) await api.updateLocation(existing.id, payload);
        else await api.createLocation(payload);
        await refreshData();
        close();
        renderApp();
      });
    }
  );
}

function openStationModal(existing = null) {
  const t = (k) => i18n.t(k);
  const isAdmin = state.user.role === 'ADMIN';
  const types = ['EV_CHARGER_ALARM', 'SOLAR_PV', 'SMART_PARKING', 'WIND_TURBINE', 'HVAC_AC'];

  openModal(
    existing ? `${t('editBtn')} ${existing.name}` : t('addStationBtn'),
    `
      <form id="modal-st-form">
        ${
          isAdmin
            ? `<div class="form-group">
                <label>${esc(t('assignOwnerLabel'))}</label>
                <select class="form-control" id="m-st-owner">
                  ${state.users.map((u) => `<option value="${esc(u.id)}" ${(existing?.ownerId || state.user.id) === u.id ? 'selected' : ''}>${esc(u.fullName)} (${esc(u.email)})</option>`).join('')}
                </select>
              </div>`
            : ''
        }
        <div class="form-row-2">
          <div class="form-group">
            <label>${esc(t('nameLabel'))}</label>
            <input class="form-control" id="m-st-name" required value="${esc(existing?.name || '')}" />
          </div>
          <div class="form-group">
            <label>${esc(t('serialLabel'))}</label>
            <input class="form-control" id="m-st-serial" ${existing ? 'disabled' : 'required'} value="${esc(existing?.serialNumber || `SCL-${Date.now().toString().slice(-6)}`)}" />
          </div>
        </div>
        <div class="form-row-2">
          <div class="form-group">
            <label>${esc(t('assetTypeLabel'))}</label>
            <select class="form-control" id="m-st-type">
              ${types.map((tp) => `<option value="${tp}" ${(existing?.assetType || 'EV_CHARGER_ALARM') === tp ? 'selected' : ''}>${esc(t(`type_${tp}`))}</option>`).join('')}
            </select>
          </div>
          <div class="form-group">
            <label>${esc(t('locationLabel'))}</label>
            <select class="form-control" id="m-st-loc">
              <option value="">— Custom —</option>
              ${state.locations.map((l) => `<option value="${esc(l.id)}" ${existing?.locationId === l.id ? 'selected' : ''}>${esc(l.tag)} · ${esc(l.name)}</option>`).join('')}
            </select>
          </div>
        </div>
        <div class="form-row-2">
          <div class="form-group">
            <label>${esc(t('tagLabel'))}</label>
            <input class="form-control" id="m-st-tag" value="${esc(existing?.locationTag || 'Home')}" />
          </div>
          <div class="form-group">
            <label>${esc(t('modelLabel'))}</label>
            <input class="form-control" id="m-st-model" value="${esc(existing?.model || 'SafeCharge X1 · 60 kW DC / Na-ion')}" />
          </div>
        </div>
        <div class="form-group">
          <label>${esc(t('addressLabel'))}</label>
          <input class="form-control" id="m-st-addr" value="${esc(existing?.address || '')}" />
        </div>
        <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:14px;">
          <button type="submit" class="btn-primary">${esc(t('saveBtn'))}</button>
        </div>
      </form>
    `,
    (close) => {
      document.getElementById('modal-st-form')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const locVal = document.getElementById('m-st-loc').value;
        const payload = {
          ...(isAdmin ? { ownerId: document.getElementById('m-st-owner').value } : {}),
          name: document.getElementById('m-st-name').value.trim(),
          assetType: document.getElementById('m-st-type').value,
          locationId: locVal || null,
          locationTag: document.getElementById('m-st-tag').value.trim(),
          model: document.getElementById('m-st-model').value.trim(),
          address: document.getElementById('m-st-addr').value.trim()
        };
        if (existing) {
          await api.updateStation(existing.id, payload);
        } else {
          payload.serialNumber = document.getElementById('m-st-serial').value.trim();
          await api.createStation(payload);
        }
        await refreshData();
        close();
        renderApp();
      });
    }
  );
}

function openUserModal() {
  const t = (k) => i18n.t(k);
  openModal(
    t('addUserBtn'),
    `
      <form id="modal-usr-form">
        <div class="form-group">
          <label>${esc(t('fullNameLabel'))}</label>
          <input class="form-control" id="m-u-name" required />
        </div>
        <div class="form-group">
          <label>${esc(t('emailLabel'))}</label>
          <input class="form-control" id="m-u-email" type="email" required />
        </div>
        <div class="form-row-2">
          <div class="form-group">
            <label>${esc(t('passwordLabel'))}</label>
            <input class="form-control" id="m-u-pass" type="password" required minlength="6" />
          </div>
          <div class="form-group">
            <label>${esc(t('roleLabel'))}</label>
            <select class="form-control" id="m-u-role">
              <option value="USER">USER</option>
              <option value="ADMIN">ADMIN</option>
            </select>
          </div>
        </div>
        <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:14px;">
          <button type="submit" class="btn-primary">${esc(t('saveBtn'))}</button>
        </div>
      </form>
    `,
    (close) => {
      document.getElementById('modal-usr-form')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        await api.createUser({
          fullName: document.getElementById('m-u-name').value.trim(),
          email: document.getElementById('m-u-email').value.trim(),
          password: document.getElementById('m-u-pass').value,
          role: document.getElementById('m-u-role').value
        });
        await refreshData();
        close();
        renderApp();
      });
    }
  );
}

async function boot() {
  applyTheme(state.theme);

  if ('serviceWorker' in navigator && window.location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }

  api.onConnectionChange = (connected) => {
    state.realtimeConnected = connected;
    const pill = document.getElementById('rt-status-pill');
    if (pill) {
      pill.classList.toggle('connected', connected);
      const span = pill.querySelector('span:last-child');
      if (span) span.textContent = connected ? i18n.t('rtConnected') : i18n.t('rtFallback');
    }
  };

  api.onRealtimeEvent = async (evt) => {
    if (!evt || evt.type === 'system:hello') return;
    if (evt.type === 'alert:created') {
      showToast(evt.payload.title, evt.payload.message, evt.payload.severity);
    }
    await refreshData();
    if (state.user) renderCurrentView();
  };

  // Fallback periodic refresh when WebSocket/SSE is idle
  setInterval(async () => {
    if (state.user && !state.realtimeConnected) {
      try {
        await refreshData();
        renderCurrentView();
      } catch {
        // Ignore transient offline errors
      }
    }
  }, 10_000);

  if (api.accessToken) {
    try {
      const meRes = await api.me();
      state.user = meRes.user;
      await refreshData();
      api.connectRealtime();
      renderApp();
      return;
    } catch {
      api.clearTokens();
    }
  }
  renderLoginScreen();
}

boot();
