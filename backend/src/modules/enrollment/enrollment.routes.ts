import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { enrollmentService } from './enrollment.service.js';
import { success, created, error, notFound, paginated } from '../../utils/response.js';
import { authMiddleware, requireRoles } from '../../middleware/auth.js';
import { paginationSchema, stateCodeSchema, gradeLevelSchema, uuidSchema } from '../../utils/validators.js';

const schoolFiltersSchema = z.object({
  state_code: stateCodeSchema.optional(),
  city: z.string().optional(),
  distributor_id: uuidSchema.optional(),
  type: z.enum(['public', 'private', 'federal']).optional(),
  active: z.coerce.boolean().optional(),
  search: z.string().optional(),
}).merge(paginationSchema);

const studentEnrollSchema = z.object({
  user_id: uuidSchema,
  school_id: uuidSchema,
  teacher_id: uuidSchema.optional(),
  grade_level: gradeLevelSchema,
  class_name: z.string().max(20).optional(),
  edition_year: z.number().int().min(2024).max(2030).optional(),
});

const bulkEnrollSchema = z.object({
  students: z.array(z.object({
    email: z.string().email(),
    full_name: z.string().min(3),
    cpf: z.string().optional(),
    school_id: uuidSchema,
    teacher_id: uuidSchema.optional(),
    grade_level: gradeLevelSchema,
    class_name: z.string().max(20).optional(),
  })).min(1).max(500),
  edition_year: z.number().int().optional(),
});

export async function enrollmentRoutes(app: FastifyInstance) {
  // Apply auth middleware to all routes
  app.addHook('preHandler', authMiddleware);

  // ═══════════════════════════════════════════════════════════════════════════
  // Distributors
  // ═══════════════════════════════════════════════════════════════════════════

  app.get('/distributors', async (request, reply) => {
    try {
      const filters = z.object({
        state_code: stateCodeSchema.optional(),
        active: z.coerce.boolean().optional(),
      }).merge(paginationSchema).parse(request.query);

      const { distributors, total } = await enrollmentService.getDistributors(filters);
      return paginated(reply, distributors, filters.page, filters.limit, total);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to get distributors';
      return error(reply, message);
    }
  });

  app.get<{ Params: { id: string } }>('/distributors/:id', async (request, reply) => {
    try {
      const distributor = await enrollmentService.getDistributorById(request.params.id);
      if (!distributor) {
        return notFound(reply, 'Distributor not found');
      }
      return success(reply, distributor);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to get distributor';
      return error(reply, message);
    }
  });

  // ═══════════════════════════════════════════════════════════════════════════
  // Schools
  // ═══════════════════════════════════════════════════════════════════════════

  app.get('/schools', async (request, reply) => {
    try {
      const filters = schoolFiltersSchema.parse(request.query);
      const { schools, total } = await enrollmentService.getSchools(filters);
      return paginated(reply, schools, filters.page, filters.limit, total);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to get schools';
      return error(reply, message);
    }
  });

  app.get<{ Params: { id: string } }>('/schools/:id', async (request, reply) => {
    try {
      const school = await enrollmentService.getSchoolById(request.params.id);
      if (!school) {
        return notFound(reply, 'School not found');
      }
      return success(reply, school);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to get school';
      return error(reply, message);
    }
  });

  app.get<{ Params: { id: string } }>('/schools/:id/teachers', async (request, reply) => {
    try {
      const editionYear = (request.query as { edition_year?: string }).edition_year;
      const teachers = await enrollmentService.getTeachersBySchool(
        request.params.id,
        editionYear ? parseInt(editionYear, 10) : 2026
      );
      return success(reply, teachers);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to get teachers';
      return error(reply, message);
    }
  });

  app.get<{ Params: { id: string } }>('/schools/:id/students', async (request, reply) => {
    try {
      const filters = z.object({
        grade_level: gradeLevelSchema.optional(),
        status: z.enum(['enrolled', 'active', 'completed', 'dropped']).optional(),
        edition_year: z.coerce.number().int().optional(),
      }).merge(paginationSchema).parse(request.query);

      const { students, total } = await enrollmentService.getStudentsBySchool(request.params.id, filters);
      return paginated(reply, students, filters.page, filters.limit, total);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to get students';
      return error(reply, message);
    }
  });

  // ═══════════════════════════════════════════════════════════════════════════
  // Students
  // ═══════════════════════════════════════════════════════════════════════════

  app.post('/students', {
    preHandler: requireRoles('teacher', 'coordinator', 'admin', 'super_admin'),
  }, async (request, reply) => {
    try {
      const data = studentEnrollSchema.parse(request.body);
      const student = await enrollmentService.enrollStudent(data);
      return created(reply, student, 'Student enrolled successfully');
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to enroll student';
      if (message.includes('duplicate key')) {
        return error(reply, 'Student already enrolled for this edition', 409);
      }
      return error(reply, message);
    }
  });

  app.post('/students/bulk', {
    preHandler: requireRoles('teacher', 'coordinator', 'admin', 'super_admin'),
  }, async (request, reply) => {
    try {
      const data = bulkEnrollSchema.parse(request.body);
      const result = await enrollmentService.bulkEnrollStudents(
        data.students,
        data.edition_year
      );
      return success(reply, result, `${result.enrolled} students enrolled successfully`);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to bulk enroll students';
      return error(reply, message);
    }
  });

  app.get('/students/me', async (request, reply) => {
    try {
      const editionYear = (request.query as { edition_year?: string }).edition_year;
      const profile = await enrollmentService.getStudentProfile(
        request.user!.sub,
        editionYear ? parseInt(editionYear, 10) : 2026
      );

      if (!profile) {
        return notFound(reply, 'Student profile not found');
      }

      return success(reply, profile);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to get student profile';
      return error(reply, message);
    }
  });

  // Teachers routes
  app.get<{ Params: { id: string } }>('/teachers/:id/students', {
    preHandler: requireRoles('teacher', 'coordinator', 'admin', 'super_admin'),
  }, async (request, reply) => {
    try {
      const editionYear = (request.query as { edition_year?: string }).edition_year;
      const students = await enrollmentService.getStudentsByTeacher(
        request.params.id,
        editionYear ? parseInt(editionYear, 10) : 2026
      );
      return success(reply, students);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to get students';
      return error(reply, message);
    }
  });

  // ═══════════════════════════════════════════════════════════════════════════
  // Teacher Dashboard
  // ═══════════════════════════════════════════════════════════════════════════

  app.get('/teachers/me', {
    preHandler: requireRoles('teacher', 'coordinator', 'admin', 'super_admin'),
  }, async (request, reply) => {
    try {
      const editionYear = (request.query as { edition_year?: string }).edition_year;
      const profile = await enrollmentService.getTeacherProfile(
        request.user!.sub,
        editionYear ? parseInt(editionYear, 10) : 2026
      );

      if (!profile) {
        return notFound(reply, 'Teacher profile not found');
      }

      return success(reply, profile);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to get teacher profile';
      return error(reply, message);
    }
  });

  app.get('/teachers/me/classes', {
    preHandler: requireRoles('teacher', 'coordinator', 'admin', 'super_admin'),
  }, async (request, reply) => {
    try {
      const editionYear = (request.query as { edition_year?: string }).edition_year;
      const classes = await enrollmentService.getTeacherClasses(
        request.user!.sub,
        editionYear ? parseInt(editionYear, 10) : 2026
      );
      return success(reply, classes);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to get classes';
      return error(reply, message);
    }
  });

  app.get<{ Params: { classId: string } }>('/teachers/me/classes/:classId', {
    preHandler: requireRoles('teacher', 'coordinator', 'admin', 'super_admin'),
  }, async (request, reply) => {
    try {
      const editionYear = (request.query as { edition_year?: string }).edition_year;
      const classDetails = await enrollmentService.getClassDetails(
        request.user!.sub,
        request.params.classId,
        editionYear ? parseInt(editionYear, 10) : 2026
      );

      if (!classDetails) {
        return notFound(reply, 'Class not found');
      }

      return success(reply, classDetails);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to get class details';
      return error(reply, message);
    }
  });

  app.get<{ Params: { classId: string } }>('/teachers/me/classes/:classId/students', {
    preHandler: requireRoles('teacher', 'coordinator', 'admin', 'super_admin'),
  }, async (request, reply) => {
    try {
      const editionYear = (request.query as { edition_year?: string }).edition_year;
      const students = await enrollmentService.getStudentsByClass(
        request.user!.sub,
        request.params.classId,
        editionYear ? parseInt(editionYear, 10) : 2026
      );
      return success(reply, students);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to get class students';
      return error(reply, message);
    }
  });

  app.get('/teachers/me/students', {
    preHandler: requireRoles('teacher', 'coordinator', 'admin', 'super_admin'),
  }, async (request, reply) => {
    try {
      const editionYear = (request.query as { edition_year?: string }).edition_year;
      const teacher = await enrollmentService.getTeacherByUserId(
        request.user!.sub,
        editionYear ? parseInt(editionYear, 10) : 2026
      );

      if (!teacher) {
        return notFound(reply, 'Teacher not found');
      }

      const students = await enrollmentService.getStudentsByTeacher(
        teacher.id,
        editionYear ? parseInt(editionYear, 10) : 2026
      );
      return success(reply, students);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to get students';
      return error(reply, message);
    }
  });

  // ═══════════════════════════════════════════════════════════════════════════
  // Coordinator Dashboard
  // ═══════════════════════════════════════════════════════════════════════════

  app.get('/coordinators/me', {
    preHandler: requireRoles('coordinator', 'admin', 'super_admin'),
  }, async (request, reply) => {
    try {
      const editionYear = (request.query as { edition_year?: string }).edition_year;
      const profile = await enrollmentService.getCoordinatorProfile(
        request.user!.sub,
        editionYear ? parseInt(editionYear, 10) : 2026
      );

      if (!profile) {
        return notFound(reply, 'Coordinator profile not found');
      }

      return success(reply, profile);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to get coordinator profile';
      return error(reply, message);
    }
  });

  app.get('/coordinators/me/schools', {
    preHandler: requireRoles('coordinator', 'admin', 'super_admin'),
  }, async (request, reply) => {
    try {
      const editionYear = (request.query as { edition_year?: string }).edition_year;
      const filters = paginationSchema.parse(request.query);
      const { schools, total } = await enrollmentService.getSchoolsByCoordinator(
        request.user!.sub,
        editionYear ? parseInt(editionYear, 10) : 2026,
        filters
      );
      return paginated(reply, schools, filters.page, filters.limit, total);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to get schools';
      return error(reply, message);
    }
  });

  app.get('/coordinators/me/teachers', {
    preHandler: requireRoles('coordinator', 'admin', 'super_admin'),
  }, async (request, reply) => {
    try {
      const editionYear = (request.query as { edition_year?: string }).edition_year;
      const teachers = await enrollmentService.getTeachersByCoordinator(
        request.user!.sub,
        editionYear ? parseInt(editionYear, 10) : 2026
      );
      return success(reply, teachers);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to get teachers';
      return error(reply, message);
    }
  });

  // ═══════════════════════════════════════════════════════════════════════════
  // Articulator Dashboard
  // ═══════════════════════════════════════════════════════════════════════════

  app.get('/articulators/me', {
    preHandler: requireRoles('articulator', 'admin', 'super_admin'),
  }, async (request, reply) => {
    try {
      const editionYear = (request.query as { edition_year?: string }).edition_year;
      const profile = await enrollmentService.getArticulatorProfile(
        request.user!.sub,
        editionYear ? parseInt(editionYear, 10) : 2026
      );

      if (!profile) {
        return notFound(reply, 'Articulator profile not found');
      }

      return success(reply, profile);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to get articulator profile';
      return error(reply, message);
    }
  });

  app.get('/articulators/me/schools', {
    preHandler: requireRoles('articulator', 'admin', 'super_admin'),
  }, async (request, reply) => {
    try {
      const editionYear = (request.query as { edition_year?: string }).edition_year;
      const filters = paginationSchema.parse(request.query);
      const { schools, total } = await enrollmentService.getSchoolsByArticulator(
        request.user!.sub,
        editionYear ? parseInt(editionYear, 10) : 2026,
        filters
      );
      return paginated(reply, schools, filters.page, filters.limit, total);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to get schools';
      return error(reply, message);
    }
  });

  // ═══════════════════════════════════════════════════════════════════════════
  // Distributor Dashboard
  // ═══════════════════════════════════════════════════════════════════════════

  app.get('/distributors/me', {
    preHandler: requireRoles('distributor_admin', 'admin', 'super_admin'),
  }, async (request, reply) => {
    try {
      const editionYear = (request.query as { edition_year?: string }).edition_year;
      const profile = await enrollmentService.getDistributorAdminProfile(
        request.user!.sub,
        editionYear ? parseInt(editionYear, 10) : 2026
      );

      if (!profile) {
        return notFound(reply, 'Distributor admin profile not found');
      }

      return success(reply, profile);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to get distributor profile';
      return error(reply, message);
    }
  });

  app.get('/distributors/me/municipalities', {
    preHandler: requireRoles('distributor_admin', 'admin', 'super_admin'),
  }, async (request, reply) => {
    try {
      const municipalities = await enrollmentService.getMunicipalitiesByDistributorAdmin(
        request.user!.sub
      );
      return success(reply, municipalities);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to get municipalities';
      return error(reply, message);
    }
  });

  app.get('/distributors/me/schools', {
    preHandler: requireRoles('distributor_admin', 'admin', 'super_admin'),
  }, async (request, reply) => {
    try {
      const filters = paginationSchema.parse(request.query);
      const { schools, total } = await enrollmentService.getSchoolsByDistributorAdmin(
        request.user!.sub,
        filters
      );
      return paginated(reply, schools, filters.page, filters.limit, total);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to get schools';
      return error(reply, message);
    }
  });

  // ═══════════════════════════════════════════════════════════════════════════
  // Municipalities
  // ═══════════════════════════════════════════════════════════════════════════

  app.get('/municipalities', async (request, reply) => {
    try {
      const filters = z.object({
        state_code: stateCodeSchema.optional(),
        distributor_id: uuidSchema.optional(),
      }).merge(paginationSchema).parse(request.query);

      const { municipalities, total } = await enrollmentService.getMunicipalities(filters);
      return paginated(reply, municipalities, filters.page, filters.limit, total);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to get municipalities';
      return error(reply, message);
    }
  });

  // ═══════════════════════════════════════════════════════════════════════════
  // Student Enrollment Requests (Teacher workflow)
  // ═══════════════════════════════════════════════════════════════════════════

  app.get('/teachers/me/enrollment-requests', {
    preHandler: requireRoles('teacher', 'coordinator', 'admin', 'super_admin'),
  }, async (request, reply) => {
    try {
      const editionYear = (request.query as { edition_year?: string }).edition_year;
      const teacher = await enrollmentService.getTeacherByUserId(
        request.user!.sub,
        editionYear ? parseInt(editionYear, 10) : 2026
      );

      if (!teacher) {
        return notFound(reply, 'Teacher not found');
      }

      const filters = z.object({
        status: z.enum(['pending', 'approved', 'rejected']).optional(),
      }).merge(paginationSchema).parse(request.query);

      const { requests, total } = await enrollmentService.getStudentEnrollmentRequests(
        teacher.id,
        filters
      );
      return paginated(reply, requests, filters.page, filters.limit, total);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to get enrollment requests';
      return error(reply, message);
    }
  });

  app.post<{ Params: { id: string } }>('/enrollment-requests/:id/approve', {
    preHandler: requireRoles('teacher', 'coordinator', 'admin', 'super_admin'),
  }, async (request, reply) => {
    try {
      await enrollmentService.approveStudentEnrollment(
        request.params.id,
        request.user!.sub
      );
      return success(reply, null, 'Enrollment approved successfully');
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to approve enrollment';
      return error(reply, message);
    }
  });

  app.post<{ Params: { id: string } }>('/enrollment-requests/:id/reject', {
    preHandler: requireRoles('teacher', 'coordinator', 'admin', 'super_admin'),
  }, async (request, reply) => {
    try {
      const body = z.object({
        reason: z.string().optional(),
      }).parse(request.body || {});

      await enrollmentService.rejectStudentEnrollment(
        request.params.id,
        request.user!.sub,
        body.reason
      );
      return success(reply, null, 'Enrollment rejected successfully');
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to reject enrollment';
      return error(reply, message);
    }
  });

  // ═══════════════════════════════════════════════════════════════════════════
  // School Enrollment Requests (Coordinator workflow)
  // ═══════════════════════════════════════════════════════════════════════════

  app.get('/coordinators/me/school-requests', {
    preHandler: requireRoles('coordinator', 'admin', 'super_admin'),
  }, async (request, reply) => {
    try {
      const filters = z.object({
        status: z.enum(['pending', 'approved', 'rejected']).optional(),
      }).merge(paginationSchema).parse(request.query);

      const { requests, total } = await enrollmentService.getSchoolEnrollmentRequests(
        request.user!.sub,
        filters
      );
      return paginated(reply, requests, filters.page, filters.limit, total);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to get school requests';
      return error(reply, message);
    }
  });

  app.post<{ Params: { id: string } }>('/school-requests/:id/approve', {
    preHandler: requireRoles('coordinator', 'admin', 'super_admin'),
  }, async (request, reply) => {
    try {
      await enrollmentService.approveSchoolEnrollment(
        request.params.id,
        request.user!.sub
      );
      return success(reply, null, 'School enrollment approved successfully');
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to approve school enrollment';
      return error(reply, message);
    }
  });

  app.post<{ Params: { id: string } }>('/school-requests/:id/reject', {
    preHandler: requireRoles('coordinator', 'admin', 'super_admin'),
  }, async (request, reply) => {
    try {
      const body = z.object({
        reason: z.string().optional(),
      }).parse(request.body || {});

      await enrollmentService.rejectSchoolEnrollment(
        request.params.id,
        request.user!.sub,
        body.reason
      );
      return success(reply, null, 'School enrollment rejected successfully');
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to reject school enrollment';
      return error(reply, message);
    }
  });
}
