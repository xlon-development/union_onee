import type { FastifyRequest, FastifyReply, FastifyInstance } from 'fastify';
import { sessionStore } from '../config/redis.js';
import { unauthorized, forbidden } from '../utils/response.js';
import type { JWTPayload, Session, UserRole } from '../types/index.js';

declare module 'fastify' {
  interface FastifyRequest {
    user?: JWTPayload;
    session?: Session;
  }
}

export async function authMiddleware(
  request: FastifyRequest,
  reply: FastifyReply
): Promise<void> {
  try {
    const token = extractToken(request);
    if (!token) {
      unauthorized(reply, 'No token provided');
      return;
    }

    const decoded = await request.server.jwt.verify<JWTPayload>(token);
    request.user = decoded;

    // Get session from Redis
    const session = await sessionStore.get<Session>(decoded.sessionId);
    if (!session) {
      unauthorized(reply, 'Session expired');
      return;
    }

    request.session = session;

    // Refresh session TTL
    await sessionStore.refresh(decoded.sessionId);
  } catch (error) {
    unauthorized(reply, 'Invalid token');
  }
}

export function requireRoles(...roles: UserRole[]) {
  return async function (request: FastifyRequest, reply: FastifyReply): Promise<void> {
    if (!request.user || !request.session) {
      unauthorized(reply);
      return;
    }

    if (!roles.includes(request.session.role)) {
      forbidden(reply, 'Insufficient permissions');
      return;
    }
  };
}

export function requirePermission(resource: string, action: string) {
  return async function (request: FastifyRequest, reply: FastifyReply): Promise<void> {
    if (!request.session) {
      unauthorized(reply);
      return;
    }

    const permission = `${resource}.${action}`;
    const hasPermission =
      request.session.permissions.includes(permission) ||
      request.session.permissions.includes('all.all');

    if (!hasPermission) {
      forbidden(reply, `Missing permission: ${permission}`);
      return;
    }
  };
}

function extractToken(request: FastifyRequest): string | null {
  const authHeader = request.headers.authorization;
  if (authHeader?.startsWith('Bearer ')) {
    return authHeader.slice(7);
  }

  // Also check cookies
  const cookieToken = request.cookies?.access_token;
  if (cookieToken) {
    return cookieToken;
  }

  return null;
}

export function registerAuthPlugin(app: FastifyInstance) {
  app.decorate('authenticate', authMiddleware);
  app.decorate('requireRoles', requireRoles);
  app.decorate('requirePermission', requirePermission);
}
