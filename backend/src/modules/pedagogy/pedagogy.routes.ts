import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { pedagogyService } from './pedagogy.service.js';
import { success, created, error, notFound, paginated } from '../../utils/response.js';
import { authMiddleware, requireRoles } from '../../middleware/auth.js';
import { paginationSchema, uuidSchema, gradeLevelSchema } from '../../utils/validators.js';

const progressUpdateSchema = z.object({
  content_id: uuidSchema,
  status: z.enum(['not_started', 'in_progress', 'completed']),
  score: z.number().min(0).max(100).optional(),
  time_spent_sec: z.number().int().min(0).optional(),
});

export async function pedagogyRoutes(app: FastifyInstance) {
  app.addHook('preHandler', authMiddleware);

  // ═══════════════════════════════════════════════════════════════════════════
  // Learning Paths
  // ═══════════════════════════════════════════════════════════════════════════

  app.get('/paths', async (request, reply) => {
    try {
      const filters = z.object({
        grade_level: gradeLevelSchema.optional(),
        edition_year: z.coerce.number().int().optional(),
        active: z.coerce.boolean().optional(),
      }).parse(request.query);

      const paths = await pedagogyService.getLearningPaths({
        ...filters,
        active: filters.active ?? true,
      });

      return success(reply, paths);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to get learning paths';
      return error(reply, message);
    }
  });

  app.get<{ Params: { id: string } }>('/paths/:id', async (request, reply) => {
    try {
      const path = await pedagogyService.getLearningPathById(request.params.id);

      if (!path) {
        return notFound(reply, 'Learning path not found');
      }

      return success(reply, path);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to get learning path';
      return error(reply, message);
    }
  });

  app.post('/paths', {
    preHandler: requireRoles('admin', 'super_admin'),
  }, async (request, reply) => {
    try {
      const data = z.object({
        title: z.string().min(3).max(255),
        description: z.string().optional(),
        grade_level: gradeLevelSchema,
        sequence: z.number().int().positive(),
        thumbnail_url: z.string().url().optional(),
        duration_min: z.number().int().positive().optional(),
        edition_year: z.number().int().optional(),
      }).parse(request.body);

      const path = await pedagogyService.createLearningPath({
        ...data,
        created_by: request.user!.sub,
      });

      return created(reply, path, 'Learning path created successfully');
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to create learning path';
      return error(reply, message);
    }
  });

  // ═══════════════════════════════════════════════════════════════════════════
  // Contents
  // ═══════════════════════════════════════════════════════════════════════════

  app.get<{ Params: { id: string } }>('/contents/:id', async (request, reply) => {
    try {
      const content = await pedagogyService.getContentById(request.params.id);

      if (!content) {
        return notFound(reply, 'Content not found');
      }

      return success(reply, content);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to get content';
      return error(reply, message);
    }
  });

  app.post<{ Params: { id: string } }>('/contents/:id/start', async (request, reply) => {
    try {
      const progress = await pedagogyService.startContent(
        request.user!.sub,
        request.params.id
      );

      return success(reply, progress, 'Content started');
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to start content';
      return error(reply, message);
    }
  });

  app.post<{ Params: { id: string } }>('/contents/:id/complete', async (request, reply) => {
    try {
      const body = z.object({
        score: z.number().min(0).max(100).optional(),
        time_spent_sec: z.number().int().min(0).optional(),
      }).parse(request.body);

      const progress = await pedagogyService.completeContent(
        request.user!.sub,
        request.params.id,
        body.score,
        body.time_spent_sec
      );

      return success(reply, progress, 'Content completed');
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to complete content';
      return error(reply, message);
    }
  });

  // Video progress endpoints
  app.post<{ Params: { id: string } }>('/contents/:id/video-progress', async (request, reply) => {
    try {
      const body = z.object({
        position: z.number().min(0),
        duration: z.number().min(0),
      }).parse(request.body);

      const progress = await pedagogyService.saveVideoProgress(
        request.user!.sub,
        request.params.id,
        body.position,
        body.duration
      );

      return success(reply, progress, 'Video progress saved');
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to save video progress';
      return error(reply, message);
    }
  });

  app.get<{ Params: { id: string } }>('/contents/:id/video-progress', async (request, reply) => {
    try {
      const progress = await pedagogyService.getVideoProgress(
        request.user!.sub,
        request.params.id
      );

      return success(reply, progress);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to get video progress';
      return error(reply, message);
    }
  });

  // ═══════════════════════════════════════════════════════════════════════════
  // Student Progress
  // ═══════════════════════════════════════════════════════════════════════════

  app.get('/progress', async (request, reply) => {
    try {
      const query = z.object({
        path_id: uuidSchema.optional(),
        edition_year: z.coerce.number().int().optional(),
      }).parse(request.query);

      const progress = await pedagogyService.getStudentProgress(
        request.user!.sub,
        query.path_id,
        query.edition_year || 2026
      );

      return success(reply, progress);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to get progress';
      return error(reply, message);
    }
  });

  app.post('/progress', async (request, reply) => {
    try {
      const data = progressUpdateSchema.parse(request.body);

      const content = await pedagogyService.getContentById(data.content_id);
      if (!content) {
        return notFound(reply, 'Content not found');
      }

      const progress = await pedagogyService.updateProgress({
        student_id: request.user!.sub,
        content_id: data.content_id,
        path_id: content.path_id!,
        module_id: content.module_id,
        status: data.status,
        score: data.score,
        time_spent_sec: data.time_spent_sec,
      });

      return success(reply, progress, 'Progress updated');
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to update progress';
      return error(reply, message);
    }
  });

  // ═══════════════════════════════════════════════════════════════════════════
  // Helpers
  // ═══════════════════════════════════════════════════════════════════════════

  app.get('/helpers', async (request, reply) => {
    try {
      const filters = z.object({
        category: z.string().optional(),
        grade_level: gradeLevelSchema.optional(),
        search: z.string().optional(),
      }).merge(paginationSchema).parse(request.query);

      const { helpers, total } = await pedagogyService.getHelpers(filters);
      return paginated(reply, helpers, filters.page, filters.limit, total);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to get helpers';
      return error(reply, message);
    }
  });
}
