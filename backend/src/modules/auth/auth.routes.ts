import type { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { authService } from './auth.service.js';
import {
  registerSchema,
  loginSchema,
  refreshTokenSchema,
  changePasswordSchema,
  updateProfileSchema,
  type RegisterInput,
  type LoginInput,
  type RefreshTokenInput,
  type ChangePasswordInput,
  type UpdateProfileInput,
} from './auth.schema.js';
import { success, created, error, unauthorized } from '../../utils/response.js';
import { authMiddleware } from '../../middleware/auth.js';

export async function authRoutes(app: FastifyInstance) {
  // Register
  app.post<{ Body: RegisterInput }>(
    '/register',
    {
      schema: {
        body: {
          type: 'object',
          properties: {
            email: { type: 'string', format: 'email' },
            password: { type: 'string', minLength: 8 },
            full_name: { type: 'string', minLength: 3 },
            cpf: { type: 'string' },
            phone: { type: 'string' },
            role: { type: 'string', enum: ['student', 'teacher'] },
          },
          required: ['email', 'password', 'full_name'],
        },
      },
    },
    async (request, reply) => {
      try {
        const input = registerSchema.parse(request.body);
        const result = await authService.register(input);
        return created(reply, result, 'Registration successful. Please verify your email.');
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : 'Registration failed';
        if (message.includes('duplicate key') || message.includes('already exists')) {
          return error(reply, 'Email already registered', 409);
        }
        return error(reply, message);
      }
    }
  );

  // Login
  app.post<{ Body: LoginInput }>(
    '/login',
    {
      schema: {
        body: {
          type: 'object',
          properties: {
            email: { type: 'string', format: 'email' },
            password: { type: 'string' },
          },
          required: ['email', 'password'],
        },
      },
    },
    async (request, reply) => {
      try {
        const input = loginSchema.parse(request.body);
        const ip = request.ip;
        const userAgent = request.headers['user-agent'];

        const result = await authService.login(input, ip, userAgent);

        // Sign JWT with session ID
        const accessToken = await reply.jwtSign(
          {
            sub: result.user.id,
            role: result.user.role,
            sessionId: result.accessToken,
          },
          { expiresIn: '24h' }
        );

        // Set cookies
        reply.setCookie('access_token', accessToken, {
          httpOnly: true,
          secure: process.env.NODE_ENV === 'production',
          sameSite: 'lax',
          path: '/',
          maxAge: 86400, // 24 hours
        });

        reply.setCookie('refresh_token', result.refreshToken, {
          httpOnly: true,
          secure: process.env.NODE_ENV === 'production',
          sameSite: 'lax',
          path: '/api/v1/auth/refresh',
          maxAge: 604800, // 7 days
        });

        return success(reply, {
          user: result.user,
          accessToken,
          refreshToken: result.refreshToken,
        });
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : 'Login failed';
        return unauthorized(reply, message);
      }
    }
  );

  // Logout
  app.post(
    '/logout',
    { preHandler: authMiddleware },
    async (request, reply) => {
      try {
        if (request.user && request.session) {
          await authService.logout(request.user.sessionId, request.user.sub);
        }

        reply.clearCookie('access_token');
        reply.clearCookie('refresh_token');

        return success(reply, null, 'Logged out successfully');
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : 'Logout failed';
        return error(reply, message);
      }
    }
  );

  // Refresh Token
  app.post<{ Body: RefreshTokenInput }>(
    '/refresh',
    async (request, reply) => {
      try {
        const refreshToken = request.body?.refresh_token || request.cookies?.refresh_token;

        if (!refreshToken) {
          return unauthorized(reply, 'Refresh token required');
        }

        const result = await authService.refreshTokens(refreshToken);

        // Sign new JWT
        const session = await authService.getUserById(result.accessToken);
        if (!session) {
          return unauthorized(reply, 'User not found');
        }

        const accessToken = await reply.jwtSign(
          {
            sub: session.id,
            role: session.role,
            sessionId: result.accessToken,
          },
          { expiresIn: '24h' }
        );

        reply.setCookie('access_token', accessToken, {
          httpOnly: true,
          secure: process.env.NODE_ENV === 'production',
          sameSite: 'lax',
          path: '/',
          maxAge: 86400,
        });

        reply.setCookie('refresh_token', result.refreshToken, {
          httpOnly: true,
          secure: process.env.NODE_ENV === 'production',
          sameSite: 'lax',
          path: '/api/v1/auth/refresh',
          maxAge: 604800,
        });

        return success(reply, {
          accessToken,
          refreshToken: result.refreshToken,
        });
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : 'Token refresh failed';
        return unauthorized(reply, message);
      }
    }
  );

  // Get current user
  app.get(
    '/me',
    { preHandler: authMiddleware },
    async (request, reply) => {
      try {
        const user = await authService.getUserById(request.user!.sub);
        if (!user) {
          return unauthorized(reply, 'User not found');
        }
        return success(reply, { user, session: request.session });
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : 'Failed to get user';
        return error(reply, message);
      }
    }
  );

  // Update profile
  app.patch<{ Body: UpdateProfileInput }>(
    '/me',
    { preHandler: authMiddleware },
    async (request, reply) => {
      try {
        const input = updateProfileSchema.parse(request.body);
        const user = await authService.updateProfile(request.user!.sub, input);
        return success(reply, user, 'Profile updated successfully');
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : 'Failed to update profile';
        return error(reply, message);
      }
    }
  );

  // Change password
  app.post<{ Body: ChangePasswordInput }>(
    '/change-password',
    { preHandler: authMiddleware },
    async (request, reply) => {
      try {
        const input = changePasswordSchema.parse(request.body);
        await authService.changePassword(
          request.user!.sub,
          input.current_password,
          input.new_password
        );

        reply.clearCookie('access_token');
        reply.clearCookie('refresh_token');

        return success(reply, null, 'Password changed successfully. Please login again.');
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : 'Failed to change password';
        return error(reply, message);
      }
    }
  );
}
