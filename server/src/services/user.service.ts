import type { PublicUser, SupportedLang, User, UserRole } from '../domain/types.js';
import type { IDatabaseAdapter } from '../repositories/interfaces.js';
import { generateId, hashPassword } from '../utils/crypto.js';
import { AppError } from '../utils/errors.js';
import { toPublicUser } from './auth.service.js';

export interface CreateUserInput {
  email: string;
  fullName: string;
  password: string;
  role: UserRole;
  preferredLang?: SupportedLang;
}

export interface UpdateUserInput {
  fullName?: string;
  role?: UserRole;
  isActive?: boolean;
  preferredLang?: SupportedLang;
  password?: string;
}

export class UserService {
  constructor(private readonly db: IDatabaseAdapter) {}

  async listUsers(): Promise<PublicUser[]> {
    const users = await this.db.users.listAll();
    return users.map(toPublicUser);
  }

  async createUser(input: CreateUserInput): Promise<PublicUser> {
    const email = input.email.trim().toLowerCase();
    const existing = await this.db.users.findByEmail(email);
    if (existing) {
      throw new AppError(409, 'EMAIL_EXISTS', `A user with email "${email}" already exists.`);
    }

    const now = new Date().toISOString();
    const user: User = {
      id: generateId('usr'),
      email,
      fullName: input.fullName.trim(),
      role: input.role,
      passwordHash: hashPassword(input.password),
      isActive: true,
      preferredLang: input.preferredLang ?? 'en',
      createdAt: now,
      updatedAt: now
    };

    await this.db.users.create(user);
    return toPublicUser(user);
  }

  async updateUser(
    targetId: string,
    actorId: string,
    patch: UpdateUserInput
  ): Promise<PublicUser> {
    const existing = await this.db.users.findById(targetId);
    if (!existing) {
      throw new AppError(404, 'USER_NOT_FOUND', 'User not found.');
    }

    if (targetId === actorId && patch.isActive === false) {
      throw new AppError(400, 'CANNOT_DISABLE_SELF', 'You cannot deactivate your own account.');
    }
    if (targetId === actorId && patch.role && patch.role !== 'ADMIN') {
      throw new AppError(400, 'CANNOT_DEMOTE_SELF', 'You cannot remove your own ADMIN role.');
    }

    const nextPatch: Partial<User> = {
      updatedAt: new Date().toISOString()
    };
    if (patch.fullName !== undefined) nextPatch.fullName = patch.fullName.trim();
    if (patch.role !== undefined) nextPatch.role = patch.role;
    if (patch.isActive !== undefined) nextPatch.isActive = patch.isActive;
    if (patch.preferredLang !== undefined) nextPatch.preferredLang = patch.preferredLang;
    if (patch.password) nextPatch.passwordHash = hashPassword(patch.password);

    const updated = await this.db.users.update(targetId, nextPatch);
    if (!updated) {
      throw new AppError(404, 'USER_NOT_FOUND', 'User not found.');
    }
    if (patch.isActive === false) {
      await this.db.sessions.revokeAllForUser(targetId, new Date().toISOString());
    }
    return toPublicUser(updated);
  }

  async deleteUser(targetId: string, actorId: string): Promise<void> {
    if (targetId === actorId) {
      throw new AppError(400, 'CANNOT_DELETE_SELF', 'You cannot delete your own account.');
    }
    const existing = await this.db.users.findById(targetId);
    if (!existing) {
      throw new AppError(404, 'USER_NOT_FOUND', 'User not found.');
    }
    await this.db.sessions.revokeAllForUser(targetId, new Date().toISOString());
    await this.db.users.delete(targetId);
  }
}
