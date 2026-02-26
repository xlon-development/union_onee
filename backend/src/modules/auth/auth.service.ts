import { query, transaction } from '../../config/database.js';
import { sessionStore, redis } from '../../config/redis.js';
import { hashPassword, verifyPassword, generateToken, generateSessionId, hashToken } from '../../utils/crypto.js';
import { eventLogger } from '../../services/eventLogger.js';
import type { User, Session, UserRole } from '../../types/index.js';
import type { RegisterInput, LoginInput } from './auth.schema.js';

export class AuthService {
  async register(input: RegisterInput): Promise<{ user: Omit<User, 'password_hash'>; needsVerification: boolean }> {
    const passwordHash = await hashPassword(input.password);

    const result = await query<User>(
      `INSERT INTO auth.users (email, password_hash, full_name, cpf, phone, role, status)
       VALUES ($1, $2, $3, $4, $5, $6, 'pending')
       RETURNING id, email, full_name, cpf, phone, role, status, email_verified, created_at, updated_at`,
      [input.email, passwordHash, input.full_name, input.cpf, input.phone, input.role]
    );

    const user = result.rows[0];

    // Log registration event
    await eventLogger.logRegister(user.id, user.role);

    // TODO: Send verification email
    // const verificationToken = generateToken();
    // await this.sendVerificationEmail(user.email, verificationToken);

    return {
      user,
      needsVerification: true,
    };
  }

  async login(input: LoginInput, ip?: string, userAgent?: string): Promise<{
    user: Omit<User, 'password_hash'>;
    accessToken: string;
    refreshToken: string;
    session: Session;
  }> {
    // Get user with password
    const userResult = await query<User & { password_hash: string }>(
      `SELECT id, email, password_hash, full_name, cpf, phone, role, status, email_verified,
              avatar_url, last_login_at, created_at, updated_at
       FROM auth.users
       WHERE email = $1 AND deleted_at IS NULL`,
      [input.email]
    );

    if (userResult.rows.length === 0) {
      throw new Error('Invalid email or password');
    }

    const user = userResult.rows[0];

    // Check status
    if (user.status === 'suspended') {
      throw new Error('Account suspended');
    }
    if (user.status === 'inactive') {
      throw new Error('Account inactive');
    }

    // Verify password
    const validPassword = await verifyPassword(input.password, user.password_hash);
    if (!validPassword) {
      throw new Error('Invalid email or password');
    }

    // Get permissions
    const permissionsResult = await query<{ resource: string; action: string }>(
      `SELECT resource, action FROM auth.permissions WHERE role = $1`,
      [user.role]
    );
    const permissions = permissionsResult.rows.map((p) => `${p.resource}.${p.action}`);

    // Create session
    const sessionId = generateSessionId();
    const session: Session = {
      userId: user.id,
      role: user.role,
      fullName: user.full_name,
      email: user.email,
      permissions,
      loginAt: new Date().toISOString(),
    };

    await sessionStore.set(sessionId, session, 86400); // 24 hours

    // Generate refresh token
    const refreshToken = generateToken();
    const refreshTokenHash = hashToken(refreshToken);
    const refreshExpiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days

    await query(
      `INSERT INTO auth.refresh_tokens (user_id, token_hash, expires_at)
       VALUES ($1, $2, $3)`,
      [user.id, refreshTokenHash, refreshExpiresAt]
    );

    // Create session record in DB
    await query(
      `INSERT INTO auth.sessions (id, user_id, token_hash, ip_address, user_agent, expires_at)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [sessionId, user.id, hashToken(sessionId), ip, userAgent, new Date(Date.now() + 86400000)]
    );

    // Update last login
    await query(
      `UPDATE auth.users SET last_login_at = NOW(), status = 'active' WHERE id = $1`,
      [user.id]
    );

    // Log login event
    await eventLogger.logLogin(user.id, ip, userAgent);

    // Remove password_hash from response
    const { password_hash: _, ...userWithoutPassword } = user;

    return {
      user: userWithoutPassword,
      accessToken: sessionId, // Will be signed as JWT in the route
      refreshToken,
      session,
    };
  }

  async logout(sessionId: string, userId: string): Promise<void> {
    await sessionStore.delete(sessionId);
    await query(
      `DELETE FROM auth.sessions WHERE id = $1 AND user_id = $2`,
      [sessionId, userId]
    );

    // Log logout event
    await eventLogger.logLogout(userId);
  }

  async refreshTokens(refreshToken: string): Promise<{
    accessToken: string;
    refreshToken: string;
  }> {
    const tokenHash = hashToken(refreshToken);

    const result = await query<{ id: string; user_id: string; expires_at: Date }>(
      `SELECT id, user_id, expires_at FROM auth.refresh_tokens
       WHERE token_hash = $1 AND revoked = FALSE`,
      [tokenHash]
    );

    if (result.rows.length === 0) {
      throw new Error('Invalid refresh token');
    }

    const token = result.rows[0];

    if (new Date() > token.expires_at) {
      throw new Error('Refresh token expired');
    }

    // Get user
    const userResult = await query<User>(
      `SELECT id, email, full_name, role, status FROM auth.users WHERE id = $1`,
      [token.user_id]
    );

    if (userResult.rows.length === 0) {
      throw new Error('User not found');
    }

    const user = userResult.rows[0];

    // Revoke old refresh token
    await query(
      `UPDATE auth.refresh_tokens SET revoked = TRUE, revoked_at = NOW() WHERE id = $1`,
      [token.id]
    );

    // Get permissions
    const permissionsResult = await query<{ resource: string; action: string }>(
      `SELECT resource, action FROM auth.permissions WHERE role = $1`,
      [user.role]
    );
    const permissions = permissionsResult.rows.map((p) => `${p.resource}.${p.action}`);

    // Create new session
    const sessionId = generateSessionId();
    const session: Session = {
      userId: user.id,
      role: user.role,
      fullName: user.full_name,
      email: user.email,
      permissions,
      loginAt: new Date().toISOString(),
    };

    await sessionStore.set(sessionId, session, 86400);

    // Generate new refresh token
    const newRefreshToken = generateToken();
    const newRefreshTokenHash = hashToken(newRefreshToken);
    const refreshExpiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    await query(
      `INSERT INTO auth.refresh_tokens (user_id, token_hash, expires_at)
       VALUES ($1, $2, $3)`,
      [user.id, newRefreshTokenHash, refreshExpiresAt]
    );

    return {
      accessToken: sessionId,
      refreshToken: newRefreshToken,
    };
  }

  async getUserById(userId: string): Promise<Omit<User, 'password_hash'> | null> {
    const result = await query<User>(
      `SELECT id, email, full_name, cpf, phone, role, status, email_verified,
              avatar_url, last_login_at, created_at, updated_at
       FROM auth.users WHERE id = $1 AND deleted_at IS NULL`,
      [userId]
    );

    return result.rows[0] || null;
  }

  async updateProfile(userId: string, updates: Partial<User>): Promise<User> {
    const fields: string[] = [];
    const values: unknown[] = [];
    let paramIndex = 1;

    if (updates.full_name) {
      fields.push(`full_name = $${paramIndex++}`);
      values.push(updates.full_name);
    }
    if (updates.phone) {
      fields.push(`phone = $${paramIndex++}`);
      values.push(updates.phone);
    }
    if (updates.avatar_url) {
      fields.push(`avatar_url = $${paramIndex++}`);
      values.push(updates.avatar_url);
    }

    if (fields.length === 0) {
      const user = await this.getUserById(userId);
      if (!user) throw new Error('User not found');
      return user as User;
    }

    values.push(userId);

    const result = await query<User>(
      `UPDATE auth.users SET ${fields.join(', ')}, updated_at = NOW()
       WHERE id = $${paramIndex}
       RETURNING id, email, full_name, cpf, phone, role, status, email_verified,
                 avatar_url, last_login_at, created_at, updated_at`,
      values
    );

    return result.rows[0];
  }

  async changePassword(userId: string, currentPassword: string, newPassword: string): Promise<void> {
    const result = await query<{ password_hash: string }>(
      `SELECT password_hash FROM auth.users WHERE id = $1`,
      [userId]
    );

    if (result.rows.length === 0) {
      throw new Error('User not found');
    }

    const valid = await verifyPassword(currentPassword, result.rows[0].password_hash);
    if (!valid) {
      throw new Error('Current password is incorrect');
    }

    const newHash = await hashPassword(newPassword);
    await query(
      `UPDATE auth.users SET password_hash = $1, updated_at = NOW() WHERE id = $2`,
      [newHash, userId]
    );

    // Invalidate all sessions
    const sessions = await query<{ id: string }>(
      `SELECT id FROM auth.sessions WHERE user_id = $1`,
      [userId]
    );

    for (const session of sessions.rows) {
      await sessionStore.delete(session.id);
    }

    await query(`DELETE FROM auth.sessions WHERE user_id = $1`, [userId]);
    await query(
      `UPDATE auth.refresh_tokens SET revoked = TRUE, revoked_at = NOW() WHERE user_id = $1`,
      [userId]
    );
  }
}

export const authService = new AuthService();
