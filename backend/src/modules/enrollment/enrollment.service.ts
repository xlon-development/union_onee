import { query, transaction } from '../../config/database.js';
import { cache } from '../../config/redis.js';
import type { Distributor, School, Teacher, Student } from '../../types/index.js';
import type pg from 'pg';

export class EnrollmentService {
  // ═══════════════════════════════════════════════════════════════════════════
  // Distributors
  // ═══════════════════════════════════════════════════════════════════════════

  async getDistributors(filters: {
    state_code?: string;
    active?: boolean;
    page?: number;
    limit?: number;
  }): Promise<{ distributors: Distributor[]; total: number }> {
    const conditions: string[] = [];
    const values: unknown[] = [];
    let paramIndex = 1;

    if (filters.state_code) {
      conditions.push(`state_code = $${paramIndex++}`);
      values.push(filters.state_code);
    }

    if (filters.active !== undefined) {
      conditions.push(`active = $${paramIndex++}`);
      values.push(filters.active);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const countResult = await query<{ count: string }>(
      `SELECT COUNT(*) FROM enrollment.distributors ${whereClause}`,
      values
    );

    const page = filters.page || 1;
    const limit = filters.limit || 20;
    const offset = (page - 1) * limit;

    values.push(limit, offset);

    const result = await query<Distributor>(
      `SELECT * FROM enrollment.distributors ${whereClause}
       ORDER BY name ASC
       LIMIT $${paramIndex++} OFFSET $${paramIndex}`,
      values
    );

    return {
      distributors: result.rows,
      total: parseInt(countResult.rows[0].count, 10),
    };
  }

  async getDistributorById(id: string): Promise<Distributor | null> {
    const cached = await cache.get<Distributor>(`distributor:${id}`);
    if (cached) return cached;

    const result = await query<Distributor>(
      `SELECT * FROM enrollment.distributors WHERE id = $1`,
      [id]
    );

    if (result.rows[0]) {
      await cache.set(`distributor:${id}`, result.rows[0], 3600);
    }

    return result.rows[0] || null;
  }

  async createDistributor(data: Partial<Distributor>): Promise<Distributor> {
    const result = await query<Distributor>(
      `INSERT INTO enrollment.distributors (name, cnpj, state_code, region, logo_url, contact_email, contact_phone)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [data.name, data.cnpj, data.state_code, data.region, data.logo_url, data.contact_email, data.contact_phone]
    );

    return result.rows[0];
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // Schools
  // ═══════════════════════════════════════════════════════════════════════════

  async getSchools(filters: {
    state_code?: string;
    city?: string;
    distributor_id?: string;
    type?: string;
    active?: boolean;
    search?: string;
    page?: number;
    limit?: number;
  }): Promise<{ schools: School[]; total: number }> {
    const conditions: string[] = [];
    const values: unknown[] = [];
    let paramIndex = 1;

    if (filters.state_code) {
      conditions.push(`state_code = $${paramIndex++}`);
      values.push(filters.state_code);
    }

    if (filters.city) {
      conditions.push(`city ILIKE $${paramIndex++}`);
      values.push(`%${filters.city}%`);
    }

    if (filters.distributor_id) {
      conditions.push(`distributor_id = $${paramIndex++}`);
      values.push(filters.distributor_id);
    }

    if (filters.type) {
      conditions.push(`type = $${paramIndex++}`);
      values.push(filters.type);
    }

    if (filters.active !== undefined) {
      conditions.push(`active = $${paramIndex++}`);
      values.push(filters.active);
    }

    if (filters.search) {
      conditions.push(`(name ILIKE $${paramIndex} OR inep_code ILIKE $${paramIndex++})`);
      values.push(`%${filters.search}%`);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const countResult = await query<{ count: string }>(
      `SELECT COUNT(*) FROM enrollment.schools ${whereClause}`,
      values
    );

    const page = filters.page || 1;
    const limit = filters.limit || 20;
    const offset = (page - 1) * limit;

    values.push(limit, offset);

    const result = await query<School>(
      `SELECT * FROM enrollment.schools ${whereClause}
       ORDER BY name ASC
       LIMIT $${paramIndex++} OFFSET $${paramIndex}`,
      values
    );

    return {
      schools: result.rows,
      total: parseInt(countResult.rows[0].count, 10),
    };
  }

  async getSchoolById(id: string): Promise<School | null> {
    const result = await query<School>(
      `SELECT * FROM enrollment.schools WHERE id = $1`,
      [id]
    );
    return result.rows[0] || null;
  }

  async createSchool(data: Partial<School>): Promise<School> {
    const result = await query<School>(
      `INSERT INTO enrollment.schools
       (inep_code, name, city, state_code, municipality_id, distributor_id, address, neighborhood, zip_code, phone, email, type)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
       RETURNING *`,
      [
        data.inep_code, data.name, data.city, data.state_code, data.municipality_id,
        data.distributor_id, data.address, data.neighborhood, data.zip_code,
        data.phone, data.email, data.type || 'public'
      ]
    );

    return result.rows[0];
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // Teachers
  // ═══════════════════════════════════════════════════════════════════════════

  async getTeachersBySchool(schoolId: string, editionYear = 2026): Promise<Teacher[]> {
    const result = await query<Teacher & { user_name: string; user_email: string }>(
      `SELECT t.*, u.full_name as user_name, u.email as user_email
       FROM enrollment.teachers t
       JOIN auth.users u ON u.id = t.user_id
       WHERE t.school_id = $1 AND t.edition_year = $2 AND t.active = true
       ORDER BY u.full_name`,
      [schoolId, editionYear]
    );
    return result.rows;
  }

  async createTeacher(data: {
    user_id: string;
    school_id: string;
    subject?: string;
    registration_id?: string;
    edition_year?: number;
  }): Promise<Teacher> {
    const result = await query<Teacher>(
      `INSERT INTO enrollment.teachers (user_id, school_id, subject, registration_id, edition_year)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [data.user_id, data.school_id, data.subject, data.registration_id, data.edition_year || 2026]
    );

    // Update user role
    await query(
      `UPDATE auth.users SET role = 'teacher' WHERE id = $1 AND role = 'student'`,
      [data.user_id]
    );

    return result.rows[0];
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // Students
  // ═══════════════════════════════════════════════════════════════════════════

  async getStudentsByTeacher(teacherId: string, editionYear = 2026): Promise<Student[]> {
    const result = await query<Student & { user_name: string; user_email: string }>(
      `SELECT s.*, u.full_name as user_name, u.email as user_email
       FROM enrollment.students s
       JOIN auth.users u ON u.id = s.user_id
       WHERE s.teacher_id = $1 AND s.edition_year = $2
       ORDER BY u.full_name`,
      [teacherId, editionYear]
    );
    return result.rows;
  }

  async getStudentsBySchool(schoolId: string, filters: {
    grade_level?: string;
    status?: string;
    edition_year?: number;
    page?: number;
    limit?: number;
  }): Promise<{ students: Student[]; total: number }> {
    const conditions: string[] = ['s.school_id = $1'];
    const values: unknown[] = [schoolId];
    let paramIndex = 2;

    conditions.push(`s.edition_year = $${paramIndex++}`);
    values.push(filters.edition_year || 2026);

    if (filters.grade_level) {
      conditions.push(`s.grade_level = $${paramIndex++}`);
      values.push(filters.grade_level);
    }

    if (filters.status) {
      conditions.push(`s.status = $${paramIndex++}`);
      values.push(filters.status);
    }

    const whereClause = `WHERE ${conditions.join(' AND ')}`;

    const countResult = await query<{ count: string }>(
      `SELECT COUNT(*) FROM enrollment.students s ${whereClause}`,
      values
    );

    const page = filters.page || 1;
    const limit = filters.limit || 20;
    const offset = (page - 1) * limit;

    values.push(limit, offset);

    const result = await query<Student & { user_name: string; user_email: string }>(
      `SELECT s.*, u.full_name as user_name, u.email as user_email
       FROM enrollment.students s
       JOIN auth.users u ON u.id = s.user_id
       ${whereClause}
       ORDER BY u.full_name
       LIMIT $${paramIndex++} OFFSET $${paramIndex}`,
      values
    );

    return {
      students: result.rows,
      total: parseInt(countResult.rows[0].count, 10),
    };
  }

  async enrollStudent(data: {
    user_id: string;
    school_id: string;
    teacher_id?: string;
    grade_level: string;
    class_name?: string;
    edition_year?: number;
  }): Promise<Student> {
    const result = await query<Student>(
      `INSERT INTO enrollment.students (user_id, school_id, teacher_id, grade_level, class_name, edition_year)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [data.user_id, data.school_id, data.teacher_id, data.grade_level, data.class_name, data.edition_year || 2026]
    );

    return result.rows[0];
  }

  async bulkEnrollStudents(students: Array<{
    email: string;
    full_name: string;
    cpf?: string;
    school_id: string;
    teacher_id?: string;
    grade_level: string;
    class_name?: string;
  }>, editionYear = 2026): Promise<{ enrolled: number; errors: Array<{ email: string; error: string }> }> {
    const errors: Array<{ email: string; error: string }> = [];
    let enrolled = 0;

    await transaction(async (client: pg.PoolClient) => {
      for (const student of students) {
        try {
          // Check if user exists
          const userResult = await client.query(
            `SELECT id FROM auth.users WHERE email = $1`,
            [student.email]
          );

          let userId: string;

          if (userResult.rows.length > 0) {
            userId = userResult.rows[0].id;
          } else {
            // Create user with temporary password
            const tempPassword = Math.random().toString(36).slice(-8);
            const bcrypt = await import('bcryptjs');
            const passwordHash = await bcrypt.hash(tempPassword, 12);

            const newUserResult = await client.query(
              `INSERT INTO auth.users (email, password_hash, full_name, cpf, role, status)
               VALUES ($1, $2, $3, $4, 'student', 'pending')
               RETURNING id`,
              [student.email, passwordHash, student.full_name, student.cpf]
            );

            userId = newUserResult.rows[0].id;
          }

          // Check if already enrolled
          const existingEnrollment = await client.query(
            `SELECT id FROM enrollment.students WHERE user_id = $1 AND edition_year = $2`,
            [userId, editionYear]
          );

          if (existingEnrollment.rows.length > 0) {
            errors.push({ email: student.email, error: 'Already enrolled for this edition' });
            continue;
          }

          // Enroll student
          await client.query(
            `INSERT INTO enrollment.students (user_id, school_id, teacher_id, grade_level, class_name, edition_year)
             VALUES ($1, $2, $3, $4, $5, $6)`,
            [userId, student.school_id, student.teacher_id, student.grade_level, student.class_name, editionYear]
          );

          enrolled++;
        } catch (err) {
          errors.push({
            email: student.email,
            error: err instanceof Error ? err.message : 'Unknown error'
          });
        }
      }
    });

    return { enrolled, errors };
  }

  async getStudentProfile(userId: string, editionYear = 2026): Promise<{
    student: Student;
    school: School;
    teacher?: Teacher;
    distributor?: Distributor;
  } | null> {
    const result = await query<Student & {
      school_name: string;
      school_city: string;
      school_state: string;
      teacher_name?: string;
      distributor_name?: string;
    }>(
      `SELECT s.*,
              sch.name as school_name, sch.city as school_city, sch.state_code as school_state,
              u_teacher.full_name as teacher_name,
              d.name as distributor_name
       FROM enrollment.students s
       JOIN enrollment.schools sch ON sch.id = s.school_id
       LEFT JOIN enrollment.teachers t ON t.id = s.teacher_id
       LEFT JOIN auth.users u_teacher ON u_teacher.id = t.user_id
       LEFT JOIN enrollment.distributors d ON d.id = sch.distributor_id
       WHERE s.user_id = $1 AND s.edition_year = $2`,
      [userId, editionYear]
    );

    if (result.rows.length === 0) return null;

    const row = result.rows[0];

    return {
      student: row,
      school: {
        id: row.school_id,
        name: row.school_name,
        city: row.school_city,
        state_code: row.school_state,
      } as School,
      teacher: row.teacher_name ? { id: row.teacher_id } as Teacher : undefined,
      distributor: row.distributor_name ? { name: row.distributor_name } as Distributor : undefined,
    };
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // Teacher Dashboard
  // ═══════════════════════════════════════════════════════════════════════════

  async getTeacherByUserId(userId: string, editionYear = 2026): Promise<Teacher | null> {
    const result = await query<Teacher>(
      `SELECT t.* FROM enrollment.teachers t
       WHERE t.user_id = $1 AND t.edition_year = $2 AND t.active = true`,
      [userId, editionYear]
    );
    return result.rows[0] || null;
  }

  async getTeacherProfile(userId: string, editionYear = 2026): Promise<{
    teacher: Teacher;
    school: School;
    student_count: number;
    classes: string[];
  } | null> {
    const result = await query<Teacher & {
      school_id: string;
      school_name: string;
      school_city: string;
      school_state: string;
      student_count: string;
    }>(
      `SELECT t.*,
              sch.name as school_name, sch.city as school_city, sch.state_code as school_state,
              (SELECT COUNT(*) FROM enrollment.students s WHERE s.teacher_id = t.id AND s.edition_year = $2)::text as student_count
       FROM enrollment.teachers t
       JOIN enrollment.schools sch ON sch.id = t.school_id
       WHERE t.user_id = $1 AND t.edition_year = $2 AND t.active = true`,
      [userId, editionYear]
    );

    if (result.rows.length === 0) return null;

    const row = result.rows[0];

    // Get distinct classes
    const classesResult = await query<{ class_name: string }>(
      `SELECT DISTINCT class_name FROM enrollment.students
       WHERE teacher_id = $1 AND edition_year = $2 AND class_name IS NOT NULL`,
      [row.id, editionYear]
    );

    return {
      teacher: row,
      school: {
        id: row.school_id,
        name: row.school_name,
        city: row.school_city,
        state_code: row.school_state,
      } as School,
      student_count: parseInt(row.student_count, 10),
      classes: classesResult.rows.map(r => r.class_name),
    };
  }

  async getTeacherClasses(userId: string, editionYear = 2026): Promise<Array<{
    id: string;
    class_name: string;
    grade_level: string;
    school_id: string;
    school_name: string;
    student_count: number;
    active_students: number;
    avg_progress: number;
    avg_score: number;
  }>> {
    const teacher = await this.getTeacherByUserId(userId, editionYear);
    if (!teacher) return [];

    const result = await query<{
      class_name: string;
      grade_level: string;
      school_id: string;
      school_name: string;
      student_count: string;
      active_students: string;
      avg_progress: string;
      avg_score: string;
    }>(
      `SELECT
        COALESCE(s.class_name, 'Sem turma') as class_name,
        s.grade_level,
        sch.id as school_id,
        sch.name as school_name,
        COUNT(*)::text as student_count,
        COUNT(*) FILTER (WHERE s.status = 'active')::text as active_students,
        COALESCE(AVG(
          CASE WHEN pp.completed_contents > 0 AND pp.total_contents > 0
          THEN (pp.completed_contents::float / pp.total_contents::float * 100)
          ELSE 0 END
        ), 0)::text as avg_progress,
        COALESCE(AVG(s.score), 0)::text as avg_score
       FROM enrollment.students s
       JOIN enrollment.schools sch ON sch.id = s.school_id
       LEFT JOIN pedagogy.path_progress pp ON pp.student_id = s.id
       WHERE s.teacher_id = $1 AND s.edition_year = $2
       GROUP BY s.class_name, s.grade_level, sch.id, sch.name
       ORDER BY s.grade_level, s.class_name`,
      [teacher.id, editionYear]
    );

    return result.rows.map(row => ({
      // Generate ID from class_name + grade_level (base64 encoded)
      id: Buffer.from(`${row.class_name}:${row.grade_level}`).toString('base64url'),
      class_name: row.class_name,
      grade_level: row.grade_level,
      school_id: row.school_id,
      school_name: row.school_name,
      student_count: parseInt(row.student_count, 10),
      active_students: parseInt(row.active_students, 10),
      avg_progress: Math.round(parseFloat(row.avg_progress) || 0),
      avg_score: Math.round(parseFloat(row.avg_score) || 0),
    }));
  }

  async getClassDetails(userId: string, classId: string, editionYear = 2026): Promise<{
    class_name: string;
    grade_level: string;
    school_id: string;
    school_name: string;
    student_count: number;
    active_students: number;
    at_risk_students: number;
    inactive_students: number;
    avg_progress: number;
    avg_score: number;
  } | null> {
    const teacher = await this.getTeacherByUserId(userId, editionYear);
    if (!teacher) return null;

    // Decode the class ID to get class_name and grade_level
    const decoded = Buffer.from(classId, 'base64url').toString('utf-8');
    const [className, gradeLevel] = decoded.split(':');

    const result = await query<{
      class_name: string;
      grade_level: string;
      school_id: string;
      school_name: string;
      student_count: string;
      active_students: string;
      at_risk_students: string;
      inactive_students: string;
      avg_progress: string;
      avg_score: string;
    }>(
      `SELECT
        COALESCE(s.class_name, 'Sem turma') as class_name,
        s.grade_level,
        sch.id as school_id,
        sch.name as school_name,
        COUNT(*)::text as student_count,
        COUNT(*) FILTER (WHERE s.status = 'active')::text as active_students,
        COUNT(*) FILTER (WHERE s.status = 'active' AND (
          SELECT COALESCE(
            (pp2.completed_contents::float / NULLIF(pp2.total_contents, 0)::float * 100),
            0
          ) FROM pedagogy.path_progress pp2 WHERE pp2.student_id = s.id LIMIT 1
        ) < 30)::text as at_risk_students,
        COUNT(*) FILTER (WHERE s.status = 'dropped' OR s.status = 'completed')::text as inactive_students,
        COALESCE(AVG(
          CASE WHEN pp.completed_contents > 0 AND pp.total_contents > 0
          THEN (pp.completed_contents::float / pp.total_contents::float * 100)
          ELSE 0 END
        ), 0)::text as avg_progress,
        COALESCE(AVG(s.score), 0)::text as avg_score
       FROM enrollment.students s
       JOIN enrollment.schools sch ON sch.id = s.school_id
       LEFT JOIN pedagogy.path_progress pp ON pp.student_id = s.id
       WHERE s.teacher_id = $1 AND s.edition_year = $2
         AND COALESCE(s.class_name, 'Sem turma') = $3 AND s.grade_level = $4
       GROUP BY s.class_name, s.grade_level, sch.id, sch.name`,
      [teacher.id, editionYear, className, gradeLevel]
    );

    if (result.rows.length === 0) return null;

    const row = result.rows[0];
    return {
      class_name: row.class_name,
      grade_level: row.grade_level,
      school_id: row.school_id,
      school_name: row.school_name,
      student_count: parseInt(row.student_count, 10),
      active_students: parseInt(row.active_students, 10),
      at_risk_students: parseInt(row.at_risk_students, 10),
      inactive_students: parseInt(row.inactive_students, 10),
      avg_progress: Math.round(parseFloat(row.avg_progress) || 0),
      avg_score: Math.round(parseFloat(row.avg_score) || 0),
    };
  }

  async getStudentsByClass(userId: string, classId: string, editionYear = 2026): Promise<Array<{
    id: string;
    user_id: string;
    full_name: string;
    email: string;
    progress: number;
    score: number;
    status: string;
    last_activity: string | null;
    completed_contents: number;
    total_contents: number;
  }>> {
    const teacher = await this.getTeacherByUserId(userId, editionYear);
    if (!teacher) return [];

    // Decode the class ID to get class_name and grade_level
    const decoded = Buffer.from(classId, 'base64url').toString('utf-8');
    const [className, gradeLevel] = decoded.split(':');

    const result = await query<{
      id: string;
      user_id: string;
      full_name: string;
      email: string;
      score: string;
      status: string;
      last_activity: string | null;
      completed_contents: string;
      total_contents: string;
    }>(
      `SELECT
        s.id,
        s.user_id,
        u.full_name,
        u.email,
        COALESCE(s.score, 0)::text as score,
        s.status,
        (SELECT MAX(cp.updated_at)::text FROM pedagogy.content_progress cp WHERE cp.student_id = s.id) as last_activity,
        COALESCE((SELECT SUM(pp.completed_contents) FROM pedagogy.path_progress pp WHERE pp.student_id = s.id), 0)::text as completed_contents,
        COALESCE((SELECT SUM(pp.total_contents) FROM pedagogy.path_progress pp WHERE pp.student_id = s.id), 0)::text as total_contents
       FROM enrollment.students s
       JOIN auth.users u ON u.id = s.user_id
       WHERE s.teacher_id = $1 AND s.edition_year = $2
         AND COALESCE(s.class_name, 'Sem turma') = $3 AND s.grade_level = $4
       ORDER BY u.full_name`,
      [teacher.id, editionYear, className, gradeLevel]
    );

    return result.rows.map(row => {
      const completed = parseInt(row.completed_contents, 10);
      const total = parseInt(row.total_contents, 10);
      const progress = total > 0 ? Math.round((completed / total) * 100) : 0;

      return {
        id: row.id,
        user_id: row.user_id,
        full_name: row.full_name,
        email: row.email,
        progress,
        score: parseInt(row.score, 10),
        status: row.status,
        last_activity: row.last_activity,
        completed_contents: completed,
        total_contents: total,
      };
    });
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // Coordinator Dashboard
  // ═══════════════════════════════════════════════════════════════════════════

  async getCoordinatorProfile(userId: string, editionYear = 2026): Promise<{
    coordinator: { id: string; user_id: string; municipality_id: string };
    municipality: { id: string; name: string; state_code: string };
    school_count: number;
    teacher_count: number;
    student_count: number;
  } | null> {
    const result = await query<{
      id: string;
      user_id: string;
      municipality_id: string;
      municipality_name: string;
      state_code: string;
      school_count: string;
      teacher_count: string;
      student_count: string;
    }>(
      `SELECT c.*,
              m.name as municipality_name, m.state_code,
              (SELECT COUNT(*) FROM enrollment.schools sch WHERE sch.municipality_id = c.municipality_id)::text as school_count,
              (SELECT COUNT(*) FROM enrollment.teachers t
               JOIN enrollment.schools sch2 ON sch2.id = t.school_id
               WHERE sch2.municipality_id = c.municipality_id AND t.edition_year = $2)::text as teacher_count,
              (SELECT COUNT(*) FROM enrollment.students st
               JOIN enrollment.schools sch3 ON sch3.id = st.school_id
               WHERE sch3.municipality_id = c.municipality_id AND st.edition_year = $2)::text as student_count
       FROM enrollment.coordinators c
       JOIN enrollment.municipalities m ON m.id = c.municipality_id
       WHERE c.user_id = $1 AND c.edition_year = $2 AND c.active = true`,
      [userId, editionYear]
    );

    if (result.rows.length === 0) return null;

    const row = result.rows[0];

    return {
      coordinator: {
        id: row.id,
        user_id: row.user_id,
        municipality_id: row.municipality_id,
      },
      municipality: {
        id: row.municipality_id,
        name: row.municipality_name,
        state_code: row.state_code,
      },
      school_count: parseInt(row.school_count, 10),
      teacher_count: parseInt(row.teacher_count, 10),
      student_count: parseInt(row.student_count, 10),
    };
  }

  async getSchoolsByCoordinator(userId: string, editionYear: number, filters: {
    page?: number;
    limit?: number;
  }): Promise<{ schools: School[]; total: number }> {
    const coordinator = await query<{ municipality_id: string }>(
      `SELECT municipality_id FROM enrollment.coordinators WHERE user_id = $1 AND edition_year = $2`,
      [userId, editionYear]
    );

    if (coordinator.rows.length === 0) {
      return { schools: [], total: 0 };
    }

    const municipalityId = coordinator.rows[0].municipality_id;

    const countResult = await query<{ count: string }>(
      `SELECT COUNT(*) FROM enrollment.schools WHERE municipality_id = $1`,
      [municipalityId]
    );

    const page = filters.page || 1;
    const limit = filters.limit || 20;
    const offset = (page - 1) * limit;

    const result = await query<School>(
      `SELECT * FROM enrollment.schools WHERE municipality_id = $1 ORDER BY name LIMIT $2 OFFSET $3`,
      [municipalityId, limit, offset]
    );

    return {
      schools: result.rows,
      total: parseInt(countResult.rows[0].count, 10),
    };
  }

  async getTeachersByCoordinator(userId: string, editionYear: number): Promise<Array<Teacher & { user_name: string; school_name: string }>> {
    const result = await query<Teacher & { user_name: string; user_email: string; school_name: string }>(
      `SELECT t.*, u.full_name as user_name, u.email as user_email, sch.name as school_name
       FROM enrollment.teachers t
       JOIN auth.users u ON u.id = t.user_id
       JOIN enrollment.schools sch ON sch.id = t.school_id
       JOIN enrollment.coordinators c ON c.municipality_id = sch.municipality_id
       WHERE c.user_id = $1 AND c.edition_year = $2 AND t.edition_year = $2 AND t.active = true
       ORDER BY u.full_name`,
      [userId, editionYear]
    );
    return result.rows;
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // Articulator Dashboard
  // ═══════════════════════════════════════════════════════════════════════════

  async getArticulatorProfile(userId: string, editionYear = 2026): Promise<{
    articulator: { id: string; user_id: string; distributor_id: string };
    distributor: { id: string; name: string };
    municipality_count: number;
    school_count: number;
    student_count: number;
  } | null> {
    const result = await query<{
      id: string;
      user_id: string;
      distributor_id: string;
      distributor_name: string;
      municipality_count: string;
      school_count: string;
      student_count: string;
    }>(
      `SELECT a.*,
              d.name as distributor_name,
              (SELECT COUNT(*) FROM enrollment.municipalities m WHERE m.distributor_id = a.distributor_id)::text as municipality_count,
              (SELECT COUNT(*) FROM enrollment.schools sch WHERE sch.distributor_id = a.distributor_id)::text as school_count,
              (SELECT COUNT(*) FROM enrollment.students st
               JOIN enrollment.schools sch2 ON sch2.id = st.school_id
               WHERE sch2.distributor_id = a.distributor_id AND st.edition_year = $2)::text as student_count
       FROM enrollment.articulators a
       JOIN enrollment.distributors d ON d.id = a.distributor_id
       WHERE a.user_id = $1 AND a.edition_year = $2 AND a.active = true`,
      [userId, editionYear]
    );

    if (result.rows.length === 0) return null;

    const row = result.rows[0];

    return {
      articulator: {
        id: row.id,
        user_id: row.user_id,
        distributor_id: row.distributor_id,
      },
      distributor: {
        id: row.distributor_id,
        name: row.distributor_name,
      },
      municipality_count: parseInt(row.municipality_count, 10),
      school_count: parseInt(row.school_count, 10),
      student_count: parseInt(row.student_count, 10),
    };
  }

  async getSchoolsByArticulator(userId: string, editionYear: number, filters: {
    page?: number;
    limit?: number;
  }): Promise<{ schools: School[]; total: number }> {
    const articulator = await query<{ distributor_id: string }>(
      `SELECT distributor_id FROM enrollment.articulators WHERE user_id = $1 AND edition_year = $2`,
      [userId, editionYear]
    );

    if (articulator.rows.length === 0) {
      return { schools: [], total: 0 };
    }

    const distributorId = articulator.rows[0].distributor_id;

    const countResult = await query<{ count: string }>(
      `SELECT COUNT(*) FROM enrollment.schools WHERE distributor_id = $1`,
      [distributorId]
    );

    const page = filters.page || 1;
    const limit = filters.limit || 20;
    const offset = (page - 1) * limit;

    const result = await query<School>(
      `SELECT * FROM enrollment.schools WHERE distributor_id = $1 ORDER BY name LIMIT $2 OFFSET $3`,
      [distributorId, limit, offset]
    );

    return {
      schools: result.rows,
      total: parseInt(countResult.rows[0].count, 10),
    };
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // Distributor Admin Dashboard
  // ═══════════════════════════════════════════════════════════════════════════

  async getDistributorAdminProfile(userId: string, editionYear = 2026): Promise<{
    distributor: Distributor;
    municipality_count: number;
    school_count: number;
    student_count: number;
  } | null> {
    // First check if user is a distributor admin in the distributors table
    const result = await query<Distributor & {
      municipality_count: string;
      school_count: string;
      student_count: string;
    }>(
      `SELECT d.*,
              (SELECT COUNT(*) FROM enrollment.municipalities m WHERE m.distributor_id = d.id)::text as municipality_count,
              (SELECT COUNT(*) FROM enrollment.schools sch WHERE sch.distributor_id = d.id)::text as school_count,
              (SELECT COUNT(*) FROM enrollment.students st
               JOIN enrollment.schools sch2 ON sch2.id = st.school_id
               WHERE sch2.distributor_id = d.id AND st.edition_year = $2)::text as student_count
       FROM enrollment.distributors d
       JOIN auth.users u ON u.id = $1 AND u.role = 'distributor_admin'
       WHERE d.id = (
         SELECT distributor_id FROM enrollment.articulators WHERE user_id = $1 AND edition_year = $2
         UNION
         SELECT d2.id FROM enrollment.distributors d2
         JOIN auth.users u2 ON u2.email LIKE '%' || d2.id::text || '%'
         WHERE u2.id = $1
         LIMIT 1
       )`,
      [userId, editionYear]
    );

    // If no result, try getting from session data or default first distributor for admin
    if (result.rows.length === 0) {
      // Fallback: get first distributor for testing purposes
      const fallback = await query<Distributor & {
        municipality_count: string;
        school_count: string;
        student_count: string;
      }>(
        `SELECT d.*,
                (SELECT COUNT(*) FROM enrollment.municipalities m WHERE m.distributor_id = d.id)::text as municipality_count,
                (SELECT COUNT(*) FROM enrollment.schools sch WHERE sch.distributor_id = d.id)::text as school_count,
                (SELECT COUNT(*) FROM enrollment.students st
                 JOIN enrollment.schools sch2 ON sch2.id = st.school_id
                 WHERE sch2.distributor_id = d.id AND st.edition_year = $1)::text as student_count
         FROM enrollment.distributors d
         WHERE d.active = true
         LIMIT 1`,
        [editionYear]
      );

      if (fallback.rows.length === 0) return null;

      const row = fallback.rows[0];
      return {
        distributor: row,
        municipality_count: parseInt(row.municipality_count, 10),
        school_count: parseInt(row.school_count, 10),
        student_count: parseInt(row.student_count, 10),
      };
    }

    const row = result.rows[0];

    return {
      distributor: row,
      municipality_count: parseInt(row.municipality_count, 10),
      school_count: parseInt(row.school_count, 10),
      student_count: parseInt(row.student_count, 10),
    };
  }

  async getMunicipalitiesByDistributorAdmin(userId: string): Promise<Array<{
    id: string;
    name: string;
    state_code: string;
    school_count: number;
    student_count: number;
  }>> {
    const result = await query<{
      id: string;
      name: string;
      state_code: string;
      school_count: string;
      student_count: string;
    }>(
      `SELECT m.id, m.name, m.state_code,
              (SELECT COUNT(*) FROM enrollment.schools sch WHERE sch.municipality_id = m.id)::text as school_count,
              (SELECT COUNT(*) FROM enrollment.students st
               JOIN enrollment.schools sch2 ON sch2.id = st.school_id
               WHERE sch2.municipality_id = m.id)::text as student_count
       FROM enrollment.municipalities m
       JOIN enrollment.distributors d ON d.id = m.distributor_id
       WHERE d.active = true
       ORDER BY m.name`,
      []
    );

    return result.rows.map(row => ({
      id: row.id,
      name: row.name,
      state_code: row.state_code,
      school_count: parseInt(row.school_count, 10),
      student_count: parseInt(row.student_count, 10),
    }));
  }

  async getSchoolsByDistributorAdmin(userId: string, filters: {
    page?: number;
    limit?: number;
  }): Promise<{ schools: Array<School & { municipality_name: string }>; total: number }> {
    const countResult = await query<{ count: string }>(
      `SELECT COUNT(*) FROM enrollment.schools sch
       JOIN enrollment.distributors d ON d.id = sch.distributor_id
       WHERE d.active = true`,
      []
    );

    const page = filters.page || 1;
    const limit = filters.limit || 20;
    const offset = (page - 1) * limit;

    const result = await query<School & { municipality_name: string }>(
      `SELECT sch.*, m.name as municipality_name
       FROM enrollment.schools sch
       JOIN enrollment.distributors d ON d.id = sch.distributor_id
       LEFT JOIN enrollment.municipalities m ON m.id = sch.municipality_id
       WHERE d.active = true
       ORDER BY sch.name
       LIMIT $1 OFFSET $2`,
      [limit, offset]
    );

    return {
      schools: result.rows,
      total: parseInt(countResult.rows[0].count, 10),
    };
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // Municipalities
  // ═══════════════════════════════════════════════════════════════════════════

  async getMunicipalities(filters: {
    state_code?: string;
    distributor_id?: string;
    page?: number;
    limit?: number;
  }): Promise<{ municipalities: Array<{ id: string; name: string; state_code: string; ibge_code: string }>; total: number }> {
    const conditions: string[] = [];
    const values: unknown[] = [];
    let paramIndex = 1;

    if (filters.state_code) {
      conditions.push(`state_code = $${paramIndex++}`);
      values.push(filters.state_code);
    }

    if (filters.distributor_id) {
      conditions.push(`distributor_id = $${paramIndex++}`);
      values.push(filters.distributor_id);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const countResult = await query<{ count: string }>(
      `SELECT COUNT(*) FROM enrollment.municipalities ${whereClause}`,
      values
    );

    const page = filters.page || 1;
    const limit = filters.limit || 20;
    const offset = (page - 1) * limit;

    values.push(limit, offset);

    const result = await query<{ id: string; name: string; state_code: string; ibge_code: string }>(
      `SELECT id, name, state_code, ibge_code FROM enrollment.municipalities ${whereClause}
       ORDER BY name ASC
       LIMIT $${paramIndex++} OFFSET $${paramIndex}`,
      values
    );

    return {
      municipalities: result.rows,
      total: parseInt(countResult.rows[0].count, 10),
    };
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // Student Enrollment Requests
  // ═══════════════════════════════════════════════════════════════════════════

  async getStudentEnrollmentRequests(teacherId: string, filters: {
    status?: 'pending' | 'approved' | 'rejected';
    page?: number;
    limit?: number;
  }): Promise<{
    requests: Array<{
      id: string;
      student_name: string;
      student_email: string;
      grade_level: string;
      requested_class: string;
      status: string;
      requested_at: string;
    }>;
    total: number;
  }> {
    const conditions: string[] = ['ser.teacher_id = $1'];
    const values: unknown[] = [teacherId];
    let paramIndex = 2;

    if (filters.status) {
      conditions.push(`ser.status = $${paramIndex++}`);
      values.push(filters.status);
    }

    const whereClause = `WHERE ${conditions.join(' AND ')}`;

    const countResult = await query<{ count: string }>(
      `SELECT COUNT(*) FROM enrollment.student_enrollment_requests ser ${whereClause}`,
      values
    );

    const page = filters.page || 1;
    const limit = filters.limit || 20;
    const offset = (page - 1) * limit;

    values.push(limit, offset);

    const result = await query<{
      id: string;
      student_name: string;
      student_email: string;
      grade_level: string;
      requested_class: string;
      status: string;
      requested_at: string;
    }>(
      `SELECT ser.id, u.full_name as student_name, u.email as student_email,
              ser.grade_level, ser.requested_class, ser.status::text, ser.created_at as requested_at
       FROM enrollment.student_enrollment_requests ser
       JOIN auth.users u ON u.id = ser.user_id
       ${whereClause}
       ORDER BY ser.created_at DESC
       LIMIT $${paramIndex++} OFFSET $${paramIndex}`,
      values
    );

    return {
      requests: result.rows,
      total: parseInt(countResult.rows[0].count, 10),
    };
  }

  async approveStudentEnrollment(requestId: string, reviewerId: string): Promise<void> {
    await transaction(async (client) => {
      // Get request data
      const requestResult = await client.query(
        `SELECT * FROM enrollment.student_enrollment_requests WHERE id = $1`,
        [requestId]
      );

      if (requestResult.rows.length === 0) {
        throw new Error('Enrollment request not found');
      }

      const request = requestResult.rows[0];

      // Update request status
      await client.query(
        `UPDATE enrollment.student_enrollment_requests
         SET status = 'approved', reviewed_by = $1, reviewed_at = NOW()
         WHERE id = $2`,
        [reviewerId, requestId]
      );

      // Create student enrollment
      await client.query(
        `INSERT INTO enrollment.students (user_id, school_id, teacher_id, grade_level, class_name, edition_year)
         VALUES ($1, $2, $3, $4, $5, $6)
         ON CONFLICT (user_id, edition_year) DO UPDATE SET
           school_id = EXCLUDED.school_id,
           teacher_id = EXCLUDED.teacher_id,
           grade_level = EXCLUDED.grade_level,
           class_name = EXCLUDED.class_name`,
        [request.user_id, request.school_id, request.teacher_id, request.grade_level, request.requested_class, request.edition_year]
      );
    });
  }

  async rejectStudentEnrollment(requestId: string, reviewerId: string, reason?: string): Promise<void> {
    await query(
      `UPDATE enrollment.student_enrollment_requests
       SET status = 'rejected', reviewed_by = $1, reviewed_at = NOW(), rejection_reason = $3
       WHERE id = $2`,
      [reviewerId, requestId, reason || null]
    );
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // School Enrollment Requests
  // ═══════════════════════════════════════════════════════════════════════════

  async getSchoolEnrollmentRequests(coordinatorUserId: string, filters: {
    status?: 'pending' | 'approved' | 'rejected';
    page?: number;
    limit?: number;
  }): Promise<{
    requests: Array<{
      id: string;
      school_name: string;
      inep_code: string;
      city: string;
      teachers_count: number;
      students_count: number;
      status: string;
      requested_at: string;
    }>;
    total: number;
  }> {
    const conditions: string[] = [];
    const values: unknown[] = [];
    let paramIndex = 1;

    // Get coordinator's municipality
    const coordResult = await query<{ municipality_id: string }>(
      `SELECT municipality_id FROM enrollment.coordinators WHERE user_id = $1 AND active = true`,
      [coordinatorUserId]
    );

    if (coordResult.rows.length === 0) {
      return { requests: [], total: 0 };
    }

    conditions.push(`sch.municipality_id = $${paramIndex++}`);
    values.push(coordResult.rows[0].municipality_id);

    if (filters.status) {
      conditions.push(`ser.status = $${paramIndex++}`);
      values.push(filters.status);
    }

    const whereClause = `WHERE ${conditions.join(' AND ')}`;

    const countResult = await query<{ count: string }>(
      `SELECT COUNT(*) FROM enrollment.school_enrollment_requests ser
       JOIN enrollment.schools sch ON sch.id = ser.school_id
       ${whereClause}`,
      values
    );

    const page = filters.page || 1;
    const limit = filters.limit || 20;
    const offset = (page - 1) * limit;

    values.push(limit, offset);

    const result = await query<{
      id: string;
      school_name: string;
      inep_code: string;
      city: string;
      teachers_count: number;
      students_count: number;
      status: string;
      requested_at: string;
    }>(
      `SELECT ser.id, sch.name as school_name, sch.inep_code, sch.city,
              ser.estimated_teachers as teachers_count, ser.estimated_students as students_count,
              ser.status::text, ser.created_at as requested_at
       FROM enrollment.school_enrollment_requests ser
       JOIN enrollment.schools sch ON sch.id = ser.school_id
       ${whereClause}
       ORDER BY ser.created_at DESC
       LIMIT $${paramIndex++} OFFSET $${paramIndex}`,
      values
    );

    return {
      requests: result.rows,
      total: parseInt(countResult.rows[0].count, 10),
    };
  }

  async approveSchoolEnrollment(requestId: string, reviewerId: string): Promise<void> {
    await query(
      `UPDATE enrollment.school_enrollment_requests
       SET status = 'approved', reviewed_by = $1, reviewed_at = NOW()
       WHERE id = $2`,
      [reviewerId, requestId]
    );
  }

  async rejectSchoolEnrollment(requestId: string, reviewerId: string, reason?: string): Promise<void> {
    await query(
      `UPDATE enrollment.school_enrollment_requests
       SET status = 'rejected', reviewed_by = $1, reviewed_at = NOW(), rejection_reason = $2
       WHERE id = $3`,
      [reviewerId, reason || null, requestId]
    );
  }
}

export const enrollmentService = new EnrollmentService();
