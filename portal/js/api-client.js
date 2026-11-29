import { DemoBackend } from './demo-backend.js';

/**
 * Dual-mode (Interactive Browser Demo + Live REST/WebSocket/SSE) API Client
 * for Smart-City-Led Control Platform.
 */

const STORAGE_MODE = 'scl_portal_mode';
const STORAGE_API_BASE = 'scl_portal_api_base';
const STORAGE_ACCESS = 'scl_portal_access_token';
const STORAGE_REFRESH = 'scl_portal_refresh_token';

export function detectDefaultMode() {
  const saved = localStorage.getItem(STORAGE_MODE);
  if (saved === 'demo' || saved === 'live') return saved;

  const { protocol, port } = window.location;
  if (protocol.startsWith('http') && port === '4000') {
    return 'live';
  }
  return 'demo';
}

export function detectDefaultApiBase() {
  const saved = localStorage.getItem(STORAGE_API_BASE);
  if (saved) return saved.replace(/\/+$/, '');

  const { protocol, hostname, port, origin } = window.location;
  if (protocol.startsWith('http') && (port === '4000' || hostname !== 'smartcity.idominiqe.com')) {
    if (port && port !== '5500' && port !== '8080' && port !== '3000') {
      return origin;
    }
  }
  return 'http://localhost:4000';
}

export class ApiClient {
  constructor() {
    this.mode = detectDefaultMode();
    this.apiBase = detectDefaultApiBase();
    this.accessToken = localStorage.getItem(STORAGE_ACCESS) || '';
    this.refreshToken = localStorage.getItem(STORAGE_REFRESH) || '';
    this.ws = null;
    this.sse = null;
    this.reconnectTimer = null;
    this.onRealtimeEvent = null;
    this.onConnectionChange = null;
    this.demo = new DemoBackend();
    this.demo.onRealtimeEvent = (evt) => this.onRealtimeEvent?.(evt);
  }

  setMode(mode) {
    this.mode = mode === 'live' ? 'live' : 'demo';
    localStorage.setItem(STORAGE_MODE, this.mode);
  }

  setApiBase(url) {
    this.apiBase = (url || '').trim().replace(/\/+$/, '') || 'http://localhost:4000';
    localStorage.setItem(STORAGE_API_BASE, this.apiBase);
  }

  setTokens(accessToken, refreshToken) {
    this.accessToken = accessToken || '';
    this.refreshToken = refreshToken || '';
    if (accessToken) localStorage.setItem(STORAGE_ACCESS, accessToken);
    else localStorage.removeItem(STORAGE_ACCESS);
    if (refreshToken) localStorage.setItem(STORAGE_REFRESH, refreshToken);
    else localStorage.removeItem(STORAGE_REFRESH);
  }

  clearTokens() {
    this.setTokens('', '');
  }

  resetDemo() {
    this.demo.resetDemo();
  }

  async request(path, options = {}, allowRetry = true) {
    const headers = {
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...(options.headers || {})
    };
    if (this.accessToken) {
      headers.Authorization = `Bearer ${this.accessToken}`;
    }

    let res;
    try {
      res = await fetch(`${this.apiBase}${path}`, {
        ...options,
        headers
      });
    } catch {
      const netErr = new Error('Cannot reach Backend API server.');
      netErr.code = 'NETWORK_UNREACHABLE';
      throw netErr;
    }

    if (res.status === 401 && allowRetry && this.refreshToken && !path.includes('/auth/')) {
      const refreshed = await this.tryRefresh();
      if (refreshed) {
        return this.request(path, options, false);
      }
    }

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const err = new Error(data.message || `HTTP ${res.status}`);
      err.status = res.status;
      err.code = data.error;
      throw err;
    }
    return data;
  }

  async tryRefresh() {
    if (this.mode === 'demo') return false;
    try {
      const res = await fetch(`${this.apiBase}/api/v1/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken: this.refreshToken })
      });
      if (!res.ok) {
        this.clearTokens();
        return false;
      }
      const data = await res.json();
      this.setTokens(data.accessToken, data.refreshToken);
      return true;
    } catch {
      return false;
    }
  }

  // Auth
  async login(email, password) {
    if (this.mode === 'demo') return this.demo.login(email, password);
    return this.request('/api/v1/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    });
  }

  async logout() {
    if (this.mode === 'live') {
      try {
        await this.request('/api/v1/auth/logout', {
          method: 'POST',
          body: JSON.stringify({ refreshToken: this.refreshToken || undefined })
        });
      } catch {
        // Ignore network error on logout
      }
    }
    this.disconnectRealtime();
    this.clearTokens();
  }

  async me() {
    if (this.mode === 'demo') return this.demo.me(this.accessToken);
    return this.request('/api/v1/auth/me');
  }

  // Locations
  async listLocations() {
    if (this.mode === 'demo') return this.demo.listLocations(this.accessToken);
    return this.request('/api/v1/locations');
  }

  async createLocation(payload) {
    if (this.mode === 'demo') return this.demo.createLocation(this.accessToken, payload);
    return this.request('/api/v1/locations', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
  }

  async updateLocation(id, payload) {
    if (this.mode === 'demo') return this.demo.updateLocation(this.accessToken, id, payload);
    return this.request(`/api/v1/locations/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload)
    });
  }

  async deleteLocation(id) {
    if (this.mode === 'demo') return this.demo.deleteLocation(this.accessToken, id);
    return this.request(`/api/v1/locations/${id}`, { method: 'DELETE' });
  }

  // Stations
  async listStations(query = '') {
    if (this.mode === 'demo') return this.demo.listStations(this.accessToken);
    return this.request(`/api/v1/stations${query}`);
  }

  async getStation(id) {
    if (this.mode === 'demo') return this.demo.getStation(this.accessToken, id);
    return this.request(`/api/v1/stations/${id}`);
  }

  async createStation(payload) {
    if (this.mode === 'demo') return this.demo.createStation(this.accessToken, payload);
    return this.request('/api/v1/stations', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
  }

  async updateStation(id, payload) {
    if (this.mode === 'demo') return this.demo.updateStation(this.accessToken, id, payload);
    return this.request(`/api/v1/stations/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload)
    });
  }

  async deleteStation(id) {
    if (this.mode === 'demo') return this.demo.deleteStation(this.accessToken, id);
    return this.request(`/api/v1/stations/${id}`, { method: 'DELETE' });
  }

  async getStationTelemetry(id, limit = 30) {
    if (this.mode === 'demo') return this.demo.getStationTelemetry(this.accessToken, id, limit);
    return this.request(`/api/v1/stations/${id}/telemetry?limit=${limit}`);
  }

  async simulateStation(id, scenario) {
    if (this.mode === 'demo') return this.demo.simulateStation(this.accessToken, id, scenario);
    return this.request(`/api/v1/stations/${id}/simulate`, {
      method: 'POST',
      body: JSON.stringify({ scenario })
    });
  }

  async resetStationAlarm(id) {
    if (this.mode === 'demo') return this.demo.resetStationAlarm(this.accessToken, id);
    return this.request(`/api/v1/stations/${id}/reset-alarm`, {
      method: 'POST'
    });
  }

  // Alerts
  async listAlerts(params = '') {
    if (this.mode === 'demo') return this.demo.listAlerts(this.accessToken);
    return this.request(`/api/v1/alerts${params}`);
  }

  async acknowledgeAlert(id) {
    if (this.mode === 'demo') return this.demo.acknowledgeAlert(this.accessToken, id);
    return this.request(`/api/v1/alerts/${id}/acknowledge`, { method: 'POST' });
  }

  async resolveAlert(id) {
    if (this.mode === 'demo') return this.demo.resolveAlert(this.accessToken, id);
    return this.request(`/api/v1/alerts/${id}/resolve`, { method: 'POST' });
  }

  // Admin Users
  async listUsers() {
    if (this.mode === 'demo') return this.demo.listUsers(this.accessToken);
    return this.request('/api/v1/admin/users');
  }

  async createUser(payload) {
    if (this.mode === 'demo') return this.demo.createUser(this.accessToken, payload);
    return this.request('/api/v1/admin/users', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
  }

  async updateUser(id, payload) {
    if (this.mode === 'demo') return this.demo.updateUser(this.accessToken, id, payload);
    return this.request(`/api/v1/admin/users/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload)
    });
  }

  async deleteUser(id) {
    if (this.mode === 'demo') return this.demo.deleteUser(this.accessToken, id);
    return this.request(`/api/v1/admin/users/${id}`, { method: 'DELETE' });
  }

  // Real-time WebSocket + SSE + Polling Fallback
  connectRealtime() {
    this.disconnectRealtime();
    if (!this.accessToken) return;

    if (this.mode === 'demo') {
      this.onConnectionChange?.(true, 'demo');
      return;
    }

    try {
      const wsBase = this.apiBase.replace(/^http/i, 'ws');
      const ws = new WebSocket(`${wsBase}/ws?token=${encodeURIComponent(this.accessToken)}`);
      this.ws = ws;

      ws.onopen = () => {
        this.onConnectionChange?.(true, 'ws');
      };

      ws.onmessage = (ev) => {
        try {
          const parsed = JSON.parse(ev.data);
          this.onRealtimeEvent?.(parsed);
        } catch {
          // Ignore malformed frame
        }
      };

      ws.onclose = () => {
        this.onConnectionChange?.(false, 'polling');
        this.startSseOrPollFallback();
      };

      ws.onerror = () => {
        ws.close();
      };
    } catch {
      this.startSseOrPollFallback();
    }
  }

  startSseOrPollFallback() {
    if (this.mode === 'demo' || !this.accessToken) return;
    if (!this.sse && typeof EventSource !== 'undefined') {
      try {
        const sse = new EventSource(
          `${this.apiBase}/api/v1/stream?token=${encodeURIComponent(this.accessToken)}`
        );
        this.sse = sse;
        sse.onopen = () => this.onConnectionChange?.(true, 'sse');
        ['station:status', 'station:telemetry', 'alert:created', 'alert:updated'].forEach((evt) => {
          sse.addEventListener(evt, (e) => {
            try {
              this.onRealtimeEvent?.(JSON.parse(e.data));
            } catch {
              // Ignore
            }
          });
        });
        sse.onerror = () => {
          sse.close();
          this.sse = null;
          this.onConnectionChange?.(false, 'polling');
        };
      } catch {
        // Fallback to polling below
      }
    }

    if (!this.reconnectTimer) {
      this.reconnectTimer = setTimeout(() => {
        this.reconnectTimer = null;
        if (this.accessToken && this.mode === 'live') this.connectRealtime();
      }, 12_000);
    }
  }

  disconnectRealtime() {
    if (this.ws) {
      this.ws.onclose = null;
      this.ws.close();
      this.ws = null;
    }
    if (this.sse) {
      this.sse.close();
      this.sse = null;
    }
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
  }
}
