import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { analyticsService } from './analytics.service.js';
import { success, error, paginated } from '../../utils/response.js';
import { authMiddleware, requireRoles } from '../../middleware/auth.js';
import { uuidSchema, stateCodeSchema, gradeLevelSchema, paginationSchema } from '../../utils/validators.js';

export async function analyticsRoutes(app: FastifyInstance) {
  app.addHook('preHandler', authMiddleware);

  // ═══════════════════════════════════════════════════════════════════════════
  // Dashboard
  // ═══════════════════════════════════════════════════════════════════════════

  app.get('/dashboard', {
    preHandler: requireRoles('coordinator', 'articulator', 'distributor_admin', 'admin', 'super_admin'),
  }, async (request, reply) => {
    try {
      const filters = z.object({
        state_code: stateCodeSchema.optional(),
        distributor_id: uuidSchema.optional(),
        edition_year: z.coerce.number().int().optional(),
      }).parse(request.query);

      // Apply role-based filtering
      if (request.session?.role === 'distributor_admin' && request.session.distributorId) {
        filters.distributor_id = request.session.distributorId;
      }

      const stats = await analyticsService.getDashboardStats(filters);
      return success(reply, stats);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to get dashboard stats';
      return error(reply, message);
    }
  });

  app.get('/dashboard/states', {
    preHandler: requireRoles('admin', 'super_admin'),
  }, async (request, reply) => {
    try {
      const summary = await analyticsService.getStateSummary();
      return success(reply, summary);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to get state summary';
      return error(reply, message);
    }
  });

  app.get('/dashboard/distributors', {
    preHandler: requireRoles('articulator', 'distributor_admin', 'admin', 'super_admin'),
  }, async (request, reply) => {
    try {
      const query = z.object({
        distributor_id: uuidSchema.optional(),
      }).parse(request.query);

      // Apply role-based filtering
      let distributorId = query.distributor_id;
      if (request.session?.role === 'distributor_admin' && request.session.distributorId) {
        distributorId = request.session.distributorId;
      }

      const summary = await analyticsService.getDistributorSummary(distributorId);
      return success(reply, summary);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to get distributor summary';
      return error(reply, message);
    }
  });

  // ═══════════════════════════════════════════════════════════════════════════
  // Rankings
  // ═══════════════════════════════════════════════════════════════════════════

  app.get('/rankings/students', async (request, reply) => {
    try {
      const filters = z.object({
        state_code: stateCodeSchema.optional(),
        school_id: uuidSchema.optional(),
        grade_level: gradeLevelSchema.optional(),
        limit: z.coerce.number().int().min(1).max(500).optional(),
      }).parse(request.query);

      const ranking = await analyticsService.getStudentRanking(filters);
      return success(reply, ranking);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to get student ranking';
      return error(reply, message);
    }
  });

  app.get('/rankings/schools', {
    preHandler: requireRoles('coordinator', 'articulator', 'distributor_admin', 'admin', 'super_admin'),
  }, async (request, reply) => {
    try {
      const filters = z.object({
        state_code: stateCodeSchema.optional(),
        distributor_id: uuidSchema.optional(),
        limit: z.coerce.number().int().min(1).max(500).optional(),
      }).parse(request.query);

      const ranking = await analyticsService.getSchoolRanking(filters);
      return success(reply, ranking);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to get school ranking';
      return error(reply, message);
    }
  });

  // ═══════════════════════════════════════════════════════════════════════════
  // Teacher Reports
  // ═══════════════════════════════════════════════════════════════════════════

  app.get('/teachers/me/report', {
    preHandler: requireRoles('teacher', 'coordinator', 'admin', 'super_admin'),
  }, async (request, reply) => {
    try {
      const editionYear = (request.query as { edition_year?: string }).edition_year;
      const report = await analyticsService.getTeacherReport(
        request.user!.sub,
        editionYear ? parseInt(editionYear, 10) : 2026
      );

      if (!report) {
        return error(reply, 'Teacher not found', 404);
      }

      return success(reply, report);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to get teacher report';
      return error(reply, message);
    }
  });

  // ═══════════════════════════════════════════════════════════════════════════
  // Coordinator Reports
  // ═══════════════════════════════════════════════════════════════════════════

  app.get('/coordinators/me/report', {
    preHandler: requireRoles('coordinator', 'admin', 'super_admin'),
  }, async (request, reply) => {
    try {
      const editionYear = (request.query as { edition_year?: string }).edition_year;
      const report = await analyticsService.getCoordinatorReport(
        request.user!.sub,
        editionYear ? parseInt(editionYear, 10) : 2026
      );

      if (!report) {
        return error(reply, 'Coordinator not found', 404);
      }

      return success(reply, report);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to get coordinator report';
      return error(reply, message);
    }
  });

  // ═══════════════════════════════════════════════════════════════════════════
  // Articulator Reports
  // ═══════════════════════════════════════════════════════════════════════════

  app.get('/articulators/me/report', {
    preHandler: requireRoles('articulator', 'admin', 'super_admin'),
  }, async (request, reply) => {
    try {
      const editionYear = (request.query as { edition_year?: string }).edition_year;
      const report = await analyticsService.getArticulatorReport(
        request.user!.sub,
        editionYear ? parseInt(editionYear, 10) : 2026
      );

      if (!report) {
        return error(reply, 'Articulator not found', 404);
      }

      return success(reply, report);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to get articulator report';
      return error(reply, message);
    }
  });

  app.get('/articulators/me/activities', {
    preHandler: requireRoles('articulator', 'admin', 'super_admin'),
  }, async (request, reply) => {
    try {
      const editionYear = (request.query as { edition_year?: string }).edition_year;
      const activities = await analyticsService.getArticulatorActivities(
        request.user!.sub,
        editionYear ? parseInt(editionYear, 10) : 2026
      );

      return success(reply, { activities });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to get articulator activities';
      return error(reply, message);
    }
  });

  // ═══════════════════════════════════════════════════════════════════════════
  // Distributor Reports
  // ═══════════════════════════════════════════════════════════════════════════

  app.get('/distributors/me/report', {
    preHandler: requireRoles('distributor_admin', 'admin', 'super_admin'),
  }, async (request, reply) => {
    try {
      const editionYear = (request.query as { edition_year?: string }).edition_year;
      const report = await analyticsService.getDistributorReport(
        request.user!.sub,
        editionYear ? parseInt(editionYear, 10) : 2026
      );

      if (!report) {
        return error(reply, 'Distributor admin not found', 404);
      }

      return success(reply, report);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to get distributor report';
      return error(reply, message);
    }
  });

  app.get('/distributors/me/energy', {
    preHandler: requireRoles('distributor_admin', 'admin', 'super_admin'),
  }, async (request, reply) => {
    try {
      const editionYear = (request.query as { edition_year?: string }).edition_year;
      const data = await analyticsService.getEnergyData(
        request.user!.sub,
        editionYear ? parseInt(editionYear, 10) : 2026
      );

      if (!data) {
        return error(reply, 'Distributor admin not found', 404);
      }

      return success(reply, data);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to get energy data';
      return error(reply, message);
    }
  });

  // ═══════════════════════════════════════════════════════════════════════════
  // Real-time
  // ═══════════════════════════════════════════════════════════════════════════

  app.get('/realtime', {
    preHandler: requireRoles('admin', 'super_admin'),
  }, async (request, reply) => {
    try {
      const metrics = await analyticsService.getRealtimeMetrics();
      return success(reply, metrics);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to get realtime metrics';
      return error(reply, message);
    }
  });

  // Track activity on each request (middleware)
  app.addHook('onRequest', async (request) => {
    if (request.user?.sub) {
      await analyticsService.trackUserActivity(request.user.sub).catch(() => {});
    }
  });
}
