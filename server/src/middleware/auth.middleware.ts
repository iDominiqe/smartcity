import type { FastifyReply, FastifyRequest } from 'fastify';
import type { Station, UserRole } from '../domain/types.js';
import type { IDatabaseAdapter } from '../repositories/interfaces.js';
import type { AuthService } from '../services/auth.service.js';
import { AppError } from '../utils/errors.js';

export interface AuthenticatedUser {
  userId: string;
  email: string;
  role: UserRole;
}

declare module 'fastify' {
  interface FastifyRequest {
    authUser?: AuthenticatedUser;
    deviceStation?: Station;
  }
}

export function createAuthGuards(authService: AuthService, db: IDatabaseAdapter) {
  async function requireAuth(request: FastifyRequest, _reply: FastifyReply): Promise<void> {
    const header = request.headers.authorization;
    if (!header || !header.startsWith('Bearer ')) {
      throw new AppError(401, 'MISSING_TOKEN', 'Authorization Bearer token is required.');
    }
    const token = header.slice(7).trim();
    const payload = authService.verifyAccessToken(token);
    if (!payload) {
      throw new AppError(401, 'INVALID_TOKEN', 'Access token is invalid or expired.');
    }

    const user = await db.users.findById(payload.sub);
    if (!user || !user.isActive) {
      throw new AppError(401, 'USER_INACTIVE', 'Account not found or disabled.');
    }

    request.authUser = {
      userId: user.id,
      email: user.email,
      role: user.role
    };
  }

  function requireRole(role: UserRole) {
    return async (request: FastifyRequest, reply: FastifyReply): Promise<void> => {
      if (!request.authUser) {
        await requireAuth(request, reply);
      }
      if (request.authUser?.role !== role) {
        throw new AppError(403, 'FORBIDDEN', `Role ${role} is required for this operation.`);
      }
    };
  }

  async function requireDeviceKey(
    request: FastifyRequest,
    _reply: FastifyReply
  ): Promise<void> {
    const raw = request.headers['x-device-key'];
    const apiKey = Array.isArray(raw) ? raw[0] : raw;
    if (!apiKey) {
      throw new AppError(401, 'MISSING_DEVICE_KEY', 'Header X-Device-Key is required.');
    }

    const station = await db.stations.findByDeviceApiKey(apiKey.trim());
    if (!station) {
      throw new AppError(401, 'INVALID_DEVICE_KEY', 'Unknown device API key.');
    }
    request.deviceStation = station;
  }

  return {
    requireAuth,
    requireRole,
    requireDeviceKey
  };
}
