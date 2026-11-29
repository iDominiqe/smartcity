import type { AppEnv } from '../config/env.js';
import type {
  AccessTokenPayload,
  PublicUser,
  RefreshTokenPayload,
  Session,
  User
} from '../domain/types.js';
import type { IDatabaseAdapter } from '../repositories/interfaces.js';
import {
  generateId,
  sha256Hex,
  signJwt,
  verifyJwt,
  verifyPassword
} from '../utils/crypto.js';
import { AppError } from '../utils/errors.js';

export function toPublicUser(user: User): PublicUser {
  const { passwordHash: _ignored, ...pub } = user;
  return pub;
}

export interface AuthTokenBundle {
  accessToken: string;
  refreshToken: string;
  expiresInSec: number;
  user: PublicUser;
}

export class AuthService {
  constructor(
    private readonly db: IDatabaseAdapter,
    private readonly env: AppEnv
  ) {}

  async login(
    email: string,
    password: string,
    userAgent: string | null
  ): Promise<AuthTokenBundle> {
    const user = await this.db.users.findByEmail(email);
    if (!user || !verifyPassword(password, user.passwordHash)) {
      throw new AppError(401, 'INVALID_CREDENTIALS', 'Invalid email or password.');
    }
    if (!user.isActive) {
      throw new AppError(403, 'ACCOUNT_DISABLED', 'This user account is disabled.');
    }
    return this.issueTokens(user, userAgent);
  }

  async refresh(refreshToken: string, userAgent: string | null): Promise<AuthTokenBundle> {
    const payload = verifyJwt<RefreshTokenPayload>(
      refreshToken,
      this.env.JWT_REFRESH_SECRET
    );
    if (!payload || payload.type !== 'refresh') {
      throw new AppError(401, 'INVALID_REFRESH_TOKEN', 'Refresh token is invalid or expired.');
    }

    const session = await this.db.sessions.findById(payload.sid);
    if (!session || session.revokedAt || session.refreshTokenHash !== sha256Hex(refreshToken)) {
      throw new AppError(401, 'SESSION_REVOKED', 'Session is revoked or no longer valid.');
    }
    if (new Date(session.expiresAt).getTime() <= Date.now()) {
      throw new AppError(401, 'SESSION_EXPIRED', 'Refresh session has expired.');
    }

    const user = await this.db.users.findById(session.userId);
    if (!user || !user.isActive) {
      throw new AppError(401, 'USER_UNAVAILABLE', 'User not found or disabled.');
    }

    // Rotate refresh token by revoking old session
    await this.db.sessions.revoke(session.id, new Date().toISOString());
    return this.issueTokens(user, userAgent);
  }

  async logout(refreshToken?: string): Promise<void> {
    if (!refreshToken) return;
    const payload = verifyJwt<RefreshTokenPayload>(
      refreshToken,
      this.env.JWT_REFRESH_SECRET
    );
    if (payload?.sid) {
      await this.db.sessions.revoke(payload.sid, new Date().toISOString());
    }
  }

  async getProfile(userId: string): Promise<PublicUser> {
    const user = await this.db.users.findById(userId);
    if (!user) {
      throw new AppError(404, 'USER_NOT_FOUND', 'User not found.');
    }
    return toPublicUser(user);
  }

  verifyAccessToken(token: string): AccessTokenPayload | null {
    const payload = verifyJwt<AccessTokenPayload>(token, this.env.JWT_ACCESS_SECRET);
    if (!payload || payload.type !== 'access') return null;
    return payload;
  }

  private async issueTokens(user: User, userAgent: string | null): Promise<AuthTokenBundle> {
    const sid = generateId('ses');
    const now = Date.now();

    const accessToken = signJwt(
      {
        sub: user.id,
        email: user.email,
        role: user.role,
        type: 'access'
      },
      this.env.JWT_ACCESS_SECRET,
      this.env.JWT_ACCESS_TTL_SEC
    );

    const refreshToken = signJwt(
      {
        sub: user.id,
        sid,
        type: 'refresh'
      },
      this.env.JWT_REFRESH_SECRET,
      this.env.JWT_REFRESH_TTL_SEC
    );

    const session: Session = {
      id: sid,
      userId: user.id,
      refreshTokenHash: sha256Hex(refreshToken),
      expiresAt: new Date(now + this.env.JWT_REFRESH_TTL_SEC * 1000).toISOString(),
      revokedAt: null,
      userAgent,
      createdAt: new Date(now).toISOString()
    };
    await this.db.sessions.create(session);

    return {
      accessToken,
      refreshToken,
      expiresInSec: this.env.JWT_ACCESS_TTL_SEC,
      user: toPublicUser(user)
    };
  }
}
