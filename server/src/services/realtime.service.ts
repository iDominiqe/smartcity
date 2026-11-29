import type { ServerResponse } from 'node:http';
import type { UserRole } from '../domain/types.js';

export interface WsSocketLike {
  readyState: number;
  send(data: string): void;
  on(event: string, listener: (...args: unknown[]) => void): void;
}

interface WsClient {
  socket: WsSocketLike;
  userId: string;
  role: UserRole;
}

interface SseClient {
  res: ServerResponse;
  userId: string;
  role: UserRole;
}

export interface RealtimeEvent {
  type: 'station:status' | 'station:telemetry' | 'alert:created' | 'alert:updated' | 'system:hello';
  payload: unknown;
  ts: string;
}

/**
 * Manages live WebSocket and Server-Sent Events (SSE) subscriptions.
 * Events are strictly scoped so ADMIN receives all events while USER only receives
 * events for stations/alerts they own.
 */
export class RealtimeService {
  private wsClients = new Set<WsClient>();
  private sseClients = new Set<SseClient>();

  addWsClient(socket: WsSocketLike, userId: string, role: UserRole): void {
    const client: WsClient = { socket, userId, role };
    this.wsClients.add(client);

    socket.on('close', () => {
      this.wsClients.delete(client);
    });
    socket.on('error', () => {
      this.wsClients.delete(client);
    });

    this.sendWs(client, {
      type: 'system:hello',
      payload: { connected: true, userId, role },
      ts: new Date().toISOString()
    });
  }

  addSseClient(res: ServerResponse, userId: string, role: UserRole): void {
    const client: SseClient = { res, userId, role };
    this.sseClients.add(client);

    res.on('close', () => {
      this.sseClients.delete(client);
    });

    this.sendSse(client, {
      type: 'system:hello',
      payload: { connected: true, userId, role },
      ts: new Date().toISOString()
    });
  }

  broadcastToAuthorized(ownerId: string, type: RealtimeEvent['type'], payload: unknown): void {
    const event: RealtimeEvent = {
      type,
      payload,
      ts: new Date().toISOString()
    };

    for (const client of this.wsClients) {
      if (client.role === 'ADMIN' || client.userId === ownerId) {
        this.sendWs(client, event);
      }
    }

    for (const client of this.sseClients) {
      if (client.role === 'ADMIN' || client.userId === ownerId) {
        this.sendSse(client, event);
      }
    }
  }

  private sendWs(client: WsClient, event: RealtimeEvent): void {
    if (client.socket.readyState === 1) {
      client.socket.send(JSON.stringify(event));
    }
  }

  private sendSse(client: SseClient, event: RealtimeEvent): void {
    if (!client.res.writableEnded) {
      client.res.write(`event: ${event.type}\ndata: ${JSON.stringify(event)}\n\n`);
    }
  }

  getStats(): { wsClients: number; sseClients: number } {
    return {
      wsClients: this.wsClients.size,
      sseClients: this.sseClients.size
    };
  }
}
