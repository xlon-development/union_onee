import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { assessmentService } from './assessment.service.js';
import { success, created, error, notFound, paginated } from '../../utils/response.js';
import { authMiddleware, requireRoles } from '../../middleware/auth.js';
import { paginationSchema, uuidSchema, gradeLevelSchema } from '../../utils/validators.js';

const examFiltersSchema = z.object({
  status: z.enum(['draft', 'published', 'active', 'closed', 'archived']).optional(),
  exam_type: z.enum(['quiz', 'simulado', 'prova_oficial', 'desafio']).optional(),
  grade_level: gradeLevelSchema.optional(),
  edition_year: z.coerce.number().int().optional(),
}).merge(paginationSchema);

const createExamSchema = z.object({
  title: z.string().min(3).max(255),
  description: z.string().optional(),
  instructions: z.string().optional(),
  grade_level: gradeLevelSchema,
  exam_type: z.enum(['quiz', 'simulado', 'prova_oficial', 'desafio']),
  shuffle_questions: z.boolean().optional(),
  shuffle_options: z.boolean().optional(),
  time_limit_min: z.number().int().positive().optional(),
  passing_score: z.number().min(0).max(100).optional(),
  allow_retakes: z.boolean().optional(),
  max_retakes: z.number().int().min(0).optional(),
  available_from: z.string().datetime().optional(),
  available_until: z.string().datetime().optional(),
  show_results: z.boolean().optional(),
  show_correct: z.boolean().optional(),
});

const submitAnswersSchema = z.object({
  answers: z.record(z.unknown()),
});

export async function assessmentRoutes(app: FastifyInstance) {
  // Apply auth to all routes
  app.addHook('preHandler', authMiddleware);

  // ═══════════════════════════════════════════════════════════════════════════
  // Question Banks
  // ═══════════════════════════════════════════════════════════════════════════

  app.get('/question-banks', {
    preHandler: requireRoles('admin', 'super_admin'),
  }, async (request, reply) => {
    try {
      const filters = z.object({
        category: z.string().optional(),
        grade_level: gradeLevelSchema.optional(),
        active: z.coerce.boolean().optional(),
      }).merge(paginationSchema).parse(request.query);

      const { banks, total } = await assessmentService.getQuestionBanks(filters);
      return paginated(reply, banks, filters.page, filters.limit, total);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to get question banks';
      return error(reply, message);
    }
  });

  // ═══════════════════════════════════════════════════════════════════════════
  // Exams - Admin
  // ═══════════════════════════════════════════════════════════════════════════

  app.get('/exams', async (request, reply) => {
    try {
      const filters = examFiltersSchema.parse(request.query);

      // Students only see active exams
      if (request.session?.role === 'student') {
        filters.status = 'active';
      }

      const { exams, total } = await assessmentService.getExams(filters);
      return paginated(reply, exams, filters.page, filters.limit, total);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to get exams';
      return error(reply, message);
    }
  });

  app.get('/exams/available', async (request, reply) => {
    try {
      if (request.session?.role !== 'student') {
        return error(reply, 'Only students can access available exams', 403);
      }

      // Get student's grade level
      const studentResult = await import('../../config/database.js').then(m =>
        m.query<{ grade_level: string }>(
          `SELECT grade_level FROM enrollment.students WHERE user_id = $1 AND edition_year = 2026`,
          [request.user!.sub]
        )
      );

      if (studentResult.rows.length === 0) {
        return error(reply, 'Student enrollment not found', 404);
      }

      const exams = await assessmentService.getAvailableExams(
        request.user!.sub,
        studentResult.rows[0].grade_level
      );

      return success(reply, exams);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to get available exams';
      return error(reply, message);
    }
  });

  app.post('/exams', {
    preHandler: requireRoles('admin', 'super_admin'),
  }, async (request, reply) => {
    try {
      const data = createExamSchema.parse(request.body);
      const exam = await assessmentService.createExam({
        ...data,
        created_by: request.user!.sub,
        available_from: data.available_from ? new Date(data.available_from) : undefined,
        available_until: data.available_until ? new Date(data.available_until) : undefined,
      });
      return created(reply, exam, 'Exam created successfully');
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to create exam';
      return error(reply, message);
    }
  });

  app.get<{ Params: { id: string } }>('/exams/:id', async (request, reply) => {
    try {
      const includeQuestions = request.session?.role !== 'student';
      const exam = await assessmentService.getExamById(request.params.id, includeQuestions);

      if (!exam) {
        return notFound(reply, 'Exam not found');
      }

      return success(reply, exam);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to get exam';
      return error(reply, message);
    }
  });

  app.post<{ Params: { id: string } }>('/exams/:id/questions', {
    preHandler: requireRoles('admin', 'super_admin'),
  }, async (request, reply) => {
    try {
      const body = z.object({
        question_ids: z.array(uuidSchema).min(1),
      }).parse(request.body);

      await assessmentService.addQuestionsToExam(request.params.id, body.question_ids);
      return success(reply, null, 'Questions added to exam');
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to add questions';
      return error(reply, message);
    }
  });

  // ═══════════════════════════════════════════════════════════════════════════
  // Exam Taking
  // ═══════════════════════════════════════════════════════════════════════════

  app.get<{ Params: { id: string } }>('/exams/:id/start', async (request, reply) => {
    try {
      const result = await assessmentService.startExam(
        request.params.id,
        request.user!.sub,
        request.ip,
        request.headers['user-agent']
      );

      return success(reply, result);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to start exam';
      return error(reply, message);
    }
  });

  app.post<{ Params: { id: string } }>('/exams/:id/draft', async (request, reply) => {
    try {
      const body = submitAnswersSchema.parse(request.body);
      const submissionId = (request.query as { submission_id?: string }).submission_id;

      if (!submissionId) {
        return error(reply, 'Submission ID required');
      }

      await assessmentService.saveDraft(submissionId, request.user!.sub, body.answers);
      return success(reply, { savedAt: new Date().toISOString() }, 'Draft saved');
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to save draft';
      return error(reply, message);
    }
  });

  app.post<{ Params: { id: string } }>('/exams/:id/submit', async (request, reply) => {
    try {
      const body = submitAnswersSchema.parse(request.body);
      const submissionId = (request.query as { submission_id?: string }).submission_id;

      if (!submissionId) {
        return error(reply, 'Submission ID required');
      }

      const result = await assessmentService.submitExam(
        submissionId,
        request.user!.sub,
        body.answers
      );

      return success(reply, result, 'Exam submitted successfully');
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to submit exam';
      return error(reply, message);
    }
  });

  app.get<{ Params: { id: string } }>('/exams/:id/results', async (request, reply) => {
    try {
      const submissionId = (request.query as { submission_id?: string }).submission_id;

      if (!submissionId) {
        return error(reply, 'Submission ID required');
      }

      const result = await assessmentService.getSubmissionResult(
        submissionId,
        request.user!.sub
      );

      return success(reply, result);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to get results';
      return error(reply, message);
    }
  });

  // ═══════════════════════════════════════════════════════════════════════════
  // Student Submissions
  // ═══════════════════════════════════════════════════════════════════════════

  app.get('/submissions/me', async (request, reply) => {
    try {
      const editionYear = (request.query as { edition_year?: string }).edition_year;
      const submissions = await assessmentService.getStudentSubmissions(
        request.user!.sub,
        editionYear ? parseInt(editionYear, 10) : 2026
      );

      return success(reply, submissions);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to get submissions';
      return error(reply, message);
    }
  });
}
