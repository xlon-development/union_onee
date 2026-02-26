import { query } from '../../config/database.js';
import { redis, counters } from '../../config/redis.js';

export class AnalyticsService {
  // ═══════════════════════════════════════════════════════════════════════════
  // Dashboard
  // ═══════════════════════════════════════════════════════════════════════════

  async getDashboardStats(filters: {
    state_code?: string;
    distributor_id?: string;
    edition_year?: number;
  }): Promise<{
    enrollments: { total: number; students: number; teachers: number; schools: number };
    engagement: { accessed: number; completed: number; completion_rate: number };
    exams: { taken: number; avg_score: number; passed: number };
    concurrent: number;
  }> {
    const editionYear = filters.edition_year || 2026;

    // Base conditions for filtering
    const studentConditions: string[] = ['s.edition_year = $1'];
    const values: unknown[] = [editionYear];
    let paramIndex = 2;

    if (filters.state_code) {
      studentConditions.push(`sch.state_code = $${paramIndex++}`);
      values.push(filters.state_code);
    }

    if (filters.distributor_id) {
      studentConditions.push(`sch.distributor_id = $${paramIndex++}`);
      values.push(filters.distributor_id);
    }

    const studentWhere = studentConditions.join(' AND ');

    // Enrollment stats
    const enrollmentResult = await query<{
      total_students: string;
      total_teachers: string;
      total_schools: string;
    }>(
      `SELECT
        COUNT(DISTINCT s.id) as total_students,
        COUNT(DISTINCT t.id) as total_teachers,
        COUNT(DISTINCT sch.id) as total_schools
       FROM enrollment.students s
       JOIN enrollment.schools sch ON sch.id = s.school_id
       LEFT JOIN enrollment.teachers t ON t.school_id = sch.id AND t.edition_year = $1
       WHERE ${studentWhere}`,
      values
    );

    // Engagement stats
    const engagementResult = await query<{
      accessed: string;
      completed: string;
    }>(
      `SELECT
        COUNT(DISTINCT CASE WHEN s.status IN ('active', 'completed') THEN s.id END) as accessed,
        COUNT(DISTINCT CASE WHEN s.status = 'completed' THEN s.id END) as completed
       FROM enrollment.students s
       JOIN enrollment.schools sch ON sch.id = s.school_id
       WHERE ${studentWhere}`,
      values
    );

    // Exam stats
    const examResult = await query<{
      taken: string;
      avg_score: string;
      passed: string;
    }>(
      `SELECT
        COUNT(*) as taken,
        COALESCE(AVG(sub.percentage), 0) as avg_score,
        COUNT(CASE WHEN sub.passed = true THEN 1 END) as passed
       FROM assessment.submissions sub
       JOIN enrollment.students s ON s.user_id = sub.student_id
       JOIN enrollment.schools sch ON sch.id = s.school_id
       WHERE sub.status = 'graded' AND ${studentWhere}`,
      values
    );

    // Concurrent users (from Redis)
    const today = new Date().toISOString().split('T')[0];
    const concurrent = await counters.getConcurrent(today);

    const stats = enrollmentResult.rows[0];
    const engagement = engagementResult.rows[0];
    const exams = examResult.rows[0];

    const totalStudents = parseInt(stats.total_students, 10);
    const accessed = parseInt(engagement.accessed, 10);
    const completed = parseInt(engagement.completed, 10);

    return {
      enrollments: {
        total: totalStudents + parseInt(stats.total_teachers, 10),
        students: totalStudents,
        teachers: parseInt(stats.total_teachers, 10),
        schools: parseInt(stats.total_schools, 10),
      },
      engagement: {
        accessed,
        completed,
        completion_rate: totalStudents > 0 ? Math.round((completed / totalStudents) * 100) : 0,
      },
      exams: {
        taken: parseInt(exams.taken, 10),
        avg_score: parseFloat(exams.avg_score) || 0,
        passed: parseInt(exams.passed, 10),
      },
      concurrent,
    };
  }

  async getStateSummary(): Promise<Array<{
    state_code: string;
    total_students: number;
    total_teachers: number;
    total_schools: number;
    completed_students: number;
  }>> {
    // Try materialized view first
    try {
      const result = await query<{
        state_code: string;
        total_students: number;
        total_teachers: number;
        total_schools: number;
        completed_students: number;
      }>(`SELECT * FROM analytics.state_summary ORDER BY state_code`);

      return result.rows;
    } catch {
      // Fallback to direct query
      const result = await query<{
        state_code: string;
        total_students: string;
        total_teachers: string;
        total_schools: string;
        completed_students: string;
      }>(
        `SELECT
          sch.state_code,
          COUNT(DISTINCT s.id) as total_students,
          COUNT(DISTINCT t.id) as total_teachers,
          COUNT(DISTINCT sch.id) as total_schools,
          COUNT(DISTINCT CASE WHEN s.status = 'completed' THEN s.id END) as completed_students
         FROM enrollment.schools sch
         LEFT JOIN enrollment.students s ON s.school_id = sch.id AND s.edition_year = 2026
         LEFT JOIN enrollment.teachers t ON t.school_id = sch.id AND t.edition_year = 2026
         WHERE sch.active = true
         GROUP BY sch.state_code
         ORDER BY sch.state_code`
      );

      return result.rows.map(r => ({
        state_code: r.state_code,
        total_students: parseInt(r.total_students, 10),
        total_teachers: parseInt(r.total_teachers, 10),
        total_schools: parseInt(r.total_schools, 10),
        completed_students: parseInt(r.completed_students, 10),
      }));
    }
  }

  async getDistributorSummary(distributorId?: string): Promise<Array<{
    distributor_id: string;
    distributor_name: string;
    state_code: string;
    total_schools: number;
    total_students: number;
    total_teachers: number;
  }>> {
    const result = await query<{
      distributor_id: string;
      distributor_name: string;
      state_code: string;
      total_schools: string;
      total_students: string;
      total_teachers: string;
    }>(
      `SELECT
        d.id as distributor_id,
        d.name as distributor_name,
        d.state_code,
        COUNT(DISTINCT sch.id) as total_schools,
        COUNT(DISTINCT s.id) as total_students,
        COUNT(DISTINCT t.id) as total_teachers
       FROM enrollment.distributors d
       LEFT JOIN enrollment.schools sch ON sch.distributor_id = d.id
       LEFT JOIN enrollment.students s ON s.school_id = sch.id AND s.edition_year = 2026
       LEFT JOIN enrollment.teachers t ON t.school_id = sch.id AND t.edition_year = 2026
       WHERE d.active = true ${distributorId ? 'AND d.id = $1' : ''}
       GROUP BY d.id, d.name, d.state_code
       ORDER BY d.name`,
      distributorId ? [distributorId] : []
    );

    return result.rows.map(r => ({
      distributor_id: r.distributor_id,
      distributor_name: r.distributor_name,
      state_code: r.state_code,
      total_schools: parseInt(r.total_schools, 10),
      total_students: parseInt(r.total_students, 10),
      total_teachers: parseInt(r.total_teachers, 10),
    }));
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // Rankings
  // ═══════════════════════════════════════════════════════════════════════════

  async getStudentRanking(filters: {
    state_code?: string;
    school_id?: string;
    grade_level?: string;
    limit?: number;
  }): Promise<Array<{
    position: number;
    student_name: string;
    school_name: string;
    state_code: string;
    grade_level: string;
    total_score: number;
    exams_completed: number;
  }>> {
    const conditions: string[] = ['sub.status = \'graded\''];
    const values: unknown[] = [];
    let paramIndex = 1;

    if (filters.state_code) {
      conditions.push(`sch.state_code = $${paramIndex++}`);
      values.push(filters.state_code);
    }

    if (filters.school_id) {
      conditions.push(`s.school_id = $${paramIndex++}`);
      values.push(filters.school_id);
    }

    if (filters.grade_level) {
      conditions.push(`s.grade_level = $${paramIndex++}`);
      values.push(filters.grade_level);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const limit = filters.limit || 100;

    values.push(limit);

    const result = await query<{
      student_name: string;
      school_name: string;
      state_code: string;
      grade_level: string;
      total_score: string;
      exams_completed: string;
    }>(
      `SELECT
        u.full_name as student_name,
        sch.name as school_name,
        sch.state_code,
        s.grade_level,
        SUM(sub.score) as total_score,
        COUNT(sub.id) as exams_completed
       FROM assessment.submissions sub
       JOIN enrollment.students s ON s.user_id = sub.student_id
       JOIN auth.users u ON u.id = s.user_id
       JOIN enrollment.schools sch ON sch.id = s.school_id
       ${whereClause}
       GROUP BY u.full_name, sch.name, sch.state_code, s.grade_level
       ORDER BY total_score DESC
       LIMIT $${paramIndex}`,
      values
    );

    return result.rows.map((r, index) => ({
      position: index + 1,
      student_name: r.student_name,
      school_name: r.school_name,
      state_code: r.state_code,
      grade_level: r.grade_level,
      total_score: parseFloat(r.total_score) || 0,
      exams_completed: parseInt(r.exams_completed, 10),
    }));
  }

  async getSchoolRanking(filters: {
    state_code?: string;
    distributor_id?: string;
    limit?: number;
  }): Promise<Array<{
    position: number;
    school_name: string;
    city: string;
    state_code: string;
    avg_score: number;
    total_students: number;
    completion_rate: number;
  }>> {
    const conditions: string[] = [];
    const values: unknown[] = [];
    let paramIndex = 1;

    if (filters.state_code) {
      conditions.push(`sch.state_code = $${paramIndex++}`);
      values.push(filters.state_code);
    }

    if (filters.distributor_id) {
      conditions.push(`sch.distributor_id = $${paramIndex++}`);
      values.push(filters.distributor_id);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const limit = filters.limit || 50;

    values.push(limit);

    const result = await query<{
      school_name: string;
      city: string;
      state_code: string;
      avg_score: string;
      total_students: string;
      completed_students: string;
    }>(
      `SELECT
        sch.name as school_name,
        sch.city,
        sch.state_code,
        COALESCE(AVG(sub.percentage), 0) as avg_score,
        COUNT(DISTINCT s.id) as total_students,
        COUNT(DISTINCT CASE WHEN s.status = 'completed' THEN s.id END) as completed_students
       FROM enrollment.schools sch
       LEFT JOIN enrollment.students s ON s.school_id = sch.id AND s.edition_year = 2026
       LEFT JOIN assessment.submissions sub ON sub.student_id = s.user_id AND sub.status = 'graded'
       ${whereClause}
       GROUP BY sch.id, sch.name, sch.city, sch.state_code
       HAVING COUNT(DISTINCT s.id) > 0
       ORDER BY avg_score DESC, COUNT(DISTINCT s.id) DESC
       LIMIT $${paramIndex}`,
      values
    );

    return result.rows.map((r, index) => {
      const total = parseInt(r.total_students, 10);
      const completed = parseInt(r.completed_students, 10);
      return {
        position: index + 1,
        school_name: r.school_name,
        city: r.city,
        state_code: r.state_code,
        avg_score: parseFloat(r.avg_score) || 0,
        total_students: total,
        completion_rate: total > 0 ? Math.round((completed / total) * 100) : 0,
      };
    });
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // Real-time
  // ═══════════════════════════════════════════════════════════════════════════

  async trackUserActivity(userId: string): Promise<void> {
    const today = new Date().toISOString().split('T')[0];
    await counters.incrementConcurrent(today, userId);
  }

  async getRealtimeMetrics(): Promise<{
    concurrent_users: number;
    exams_in_progress: number;
    submissions_last_hour: number;
  }> {
    const today = new Date().toISOString().split('T')[0];
    const concurrent = await counters.getConcurrent(today);

    // Exams in progress
    const examsResult = await query<{ count: string }>(
      `SELECT COUNT(*) FROM assessment.submissions WHERE status = 'in_progress'`
    );

    // Submissions in last hour
    const submissionsResult = await query<{ count: string }>(
      `SELECT COUNT(*) FROM assessment.submissions
       WHERE submitted_at > NOW() - INTERVAL '1 hour'`
    );

    return {
      concurrent_users: concurrent,
      exams_in_progress: parseInt(examsResult.rows[0].count, 10),
      submissions_last_hour: parseInt(submissionsResult.rows[0].count, 10),
    };
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // Teacher Reports
  // ═══════════════════════════════════════════════════════════════════════════

  async getTeacherReport(userId: string, editionYear = 2026): Promise<{
    total_students: number;
    avg_progress: number;
    avg_score: number;
    completion_rate: number;
    top_performers: number;
    needs_attention: number;
    classes: Array<{
      class_name: string;
      grade_level: string;
      progress: number;
      avg_score: number;
      student_count: number;
    }>;
  } | null> {
    // First get teacher ID
    const teacherResult = await query<{ id: string }>(
      `SELECT id FROM enrollment.teachers WHERE user_id = $1 AND edition_year = $2`,
      [userId, editionYear]
    );

    if (teacherResult.rows.length === 0) return null;
    const teacherId = teacherResult.rows[0].id;

    // Get overall stats
    const statsResult = await query<{
      total_students: string;
      avg_score: string;
      completed_students: string;
      top_performers: string;
      needs_attention: string;
    }>(
      `SELECT
        COUNT(*)::text as total_students,
        COALESCE(AVG(s.score), 0)::text as avg_score,
        COUNT(*) FILTER (WHERE s.status = 'completed')::text as completed_students,
        COUNT(*) FILTER (WHERE s.score >= 800)::text as top_performers,
        COUNT(*) FILTER (WHERE s.score < 400 OR s.status = 'enrolled')::text as needs_attention
       FROM enrollment.students s
       WHERE s.teacher_id = $1 AND s.edition_year = $2`,
      [teacherId, editionYear]
    );

    // Get average progress from path_progress
    const progressResult = await query<{ avg_progress: string }>(
      `SELECT COALESCE(AVG(
        CASE WHEN pp.total_contents > 0
        THEN (pp.completed_contents::float / pp.total_contents::float * 100)
        ELSE 0 END
      ), 0)::text as avg_progress
       FROM pedagogy.path_progress pp
       JOIN enrollment.students s ON s.id = pp.student_id
       WHERE s.teacher_id = $1 AND s.edition_year = $2`,
      [teacherId, editionYear]
    );

    // Get stats by class
    const classesResult = await query<{
      class_name: string;
      grade_level: string;
      avg_score: string;
      student_count: string;
    }>(
      `SELECT
        COALESCE(s.class_name, 'Sem turma') as class_name,
        s.grade_level,
        COALESCE(AVG(s.score), 0)::text as avg_score,
        COUNT(*)::text as student_count
       FROM enrollment.students s
       WHERE s.teacher_id = $1 AND s.edition_year = $2
       GROUP BY s.class_name, s.grade_level
       ORDER BY s.grade_level, s.class_name`,
      [teacherId, editionYear]
    );

    // Get progress by class
    const classProgressResult = await query<{
      class_name: string;
      grade_level: string;
      avg_progress: string;
    }>(
      `SELECT
        COALESCE(s.class_name, 'Sem turma') as class_name,
        s.grade_level,
        COALESCE(AVG(
          CASE WHEN pp.total_contents > 0
          THEN (pp.completed_contents::float / pp.total_contents::float * 100)
          ELSE 0 END
        ), 0)::text as avg_progress
       FROM enrollment.students s
       LEFT JOIN pedagogy.path_progress pp ON pp.student_id = s.id
       WHERE s.teacher_id = $1 AND s.edition_year = $2
       GROUP BY s.class_name, s.grade_level`,
      [teacherId, editionYear]
    );

    const stats = statsResult.rows[0];
    const totalStudents = parseInt(stats.total_students, 10);
    const completedStudents = parseInt(stats.completed_students, 10);

    // Merge class data with progress
    const classProgressMap = new Map(
      classProgressResult.rows.map(r => [`${r.class_name}:${r.grade_level}`, parseFloat(r.avg_progress)])
    );

    const classes = classesResult.rows.map(r => ({
      class_name: r.class_name,
      grade_level: r.grade_level,
      progress: Math.round(classProgressMap.get(`${r.class_name}:${r.grade_level}`) || 0),
      avg_score: Math.round(parseFloat(r.avg_score) || 0),
      student_count: parseInt(r.student_count, 10),
    }));

    return {
      total_students: totalStudents,
      avg_progress: Math.round(parseFloat(progressResult.rows[0]?.avg_progress) || 0),
      avg_score: Math.round(parseFloat(stats.avg_score) || 0),
      completion_rate: totalStudents > 0 ? Math.round((completedStudents / totalStudents) * 100) : 0,
      top_performers: parseInt(stats.top_performers, 10),
      needs_attention: parseInt(stats.needs_attention, 10),
      classes,
    };
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // Coordinator Reports
  // ═══════════════════════════════════════════════════════════════════════════

  async getCoordinatorReport(userId: string, editionYear = 2026): Promise<{
    total_schools: number;
    total_students: number;
    total_teachers: number;
    avg_progress: number;
    schools: Array<{
      id: string;
      name: string;
      city: string;
      student_count: number;
      progress: number;
    }>;
  } | null> {
    // Get coordinator data
    const coordResult = await query<{ id: string; state_code: string }>(
      `SELECT id, state_code FROM enrollment.coordinators WHERE user_id = $1 AND edition_year = $2`,
      [userId, editionYear]
    );

    if (coordResult.rows.length === 0) return null;
    const coord = coordResult.rows[0];

    // Get summary stats
    const statsResult = await query<{
      total_schools: string;
      total_students: string;
      total_teachers: string;
    }>(
      `SELECT
        COUNT(DISTINCT sch.id)::text as total_schools,
        COUNT(DISTINCT s.id)::text as total_students,
        COUNT(DISTINCT t.id)::text as total_teachers
       FROM enrollment.schools sch
       LEFT JOIN enrollment.students s ON s.school_id = sch.id AND s.edition_year = $2
       LEFT JOIN enrollment.teachers t ON t.school_id = sch.id AND t.edition_year = $2
       WHERE sch.state_code = $1 AND sch.active = true`,
      [coord.state_code, editionYear]
    );

    // Get progress
    const progressResult = await query<{ avg_progress: string }>(
      `SELECT COALESCE(AVG(
        CASE WHEN pp.total_contents > 0
        THEN (pp.completed_contents::float / pp.total_contents::float * 100)
        ELSE 0 END
      ), 0)::text as avg_progress
       FROM pedagogy.path_progress pp
       JOIN enrollment.students s ON s.id = pp.student_id
       JOIN enrollment.schools sch ON sch.id = s.school_id
       WHERE sch.state_code = $1 AND s.edition_year = $2`,
      [coord.state_code, editionYear]
    );

    // Get schools with stats
    const schoolsResult = await query<{
      id: string;
      name: string;
      city: string;
      student_count: string;
      avg_progress: string;
    }>(
      `SELECT
        sch.id,
        sch.name,
        sch.city,
        COUNT(DISTINCT s.id)::text as student_count,
        COALESCE(AVG(
          CASE WHEN pp.total_contents > 0
          THEN (pp.completed_contents::float / pp.total_contents::float * 100)
          ELSE 0 END
        ), 0)::text as avg_progress
       FROM enrollment.schools sch
       LEFT JOIN enrollment.students s ON s.school_id = sch.id AND s.edition_year = $2
       LEFT JOIN pedagogy.path_progress pp ON pp.student_id = s.id
       WHERE sch.state_code = $1 AND sch.active = true
       GROUP BY sch.id, sch.name, sch.city
       ORDER BY sch.name
       LIMIT 20`,
      [coord.state_code, editionYear]
    );

    const stats = statsResult.rows[0];

    return {
      total_schools: parseInt(stats.total_schools, 10),
      total_students: parseInt(stats.total_students, 10),
      total_teachers: parseInt(stats.total_teachers, 10),
      avg_progress: Math.round(parseFloat(progressResult.rows[0]?.avg_progress) || 0),
      schools: schoolsResult.rows.map(r => ({
        id: r.id,
        name: r.name,
        city: r.city,
        student_count: parseInt(r.student_count, 10),
        progress: Math.round(parseFloat(r.avg_progress) || 0),
      })),
    };
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // Articulator Reports
  // ═══════════════════════════════════════════════════════════════════════════

  async getArticulatorReport(userId: string, editionYear = 2026): Promise<{
    total_schools: number;
    total_visits: number;
    avg_progress: number;
    schools: Array<{
      id: string;
      name: string;
      status: string;
      progress: number;
    }>;
  } | null> {
    // Get articulator data
    const artResult = await query<{ id: string }>(
      `SELECT id FROM enrollment.articulators WHERE user_id = $1 AND edition_year = $2`,
      [userId, editionYear]
    );

    if (artResult.rows.length === 0) return null;
    const articulatorId = artResult.rows[0].id;

    // Get schools assigned to this articulator
    const schoolsResult = await query<{
      id: string;
      name: string;
      student_count: string;
      avg_progress: string;
    }>(
      `SELECT
        sch.id,
        sch.name,
        COUNT(DISTINCT s.id)::text as student_count,
        COALESCE(AVG(
          CASE WHEN pp.total_contents > 0
          THEN (pp.completed_contents::float / pp.total_contents::float * 100)
          ELSE 0 END
        ), 0)::text as avg_progress
       FROM enrollment.articulator_schools ars
       JOIN enrollment.schools sch ON sch.id = ars.school_id
       LEFT JOIN enrollment.students s ON s.school_id = sch.id AND s.edition_year = $2
       LEFT JOIN pedagogy.path_progress pp ON pp.student_id = s.id
       WHERE ars.articulator_id = $1
       GROUP BY sch.id, sch.name
       ORDER BY sch.name`,
      [articulatorId, editionYear]
    );

    // Calculate average progress
    const avgProgress = schoolsResult.rows.length > 0
      ? schoolsResult.rows.reduce((sum, r) => sum + parseFloat(r.avg_progress), 0) / schoolsResult.rows.length
      : 0;

    // Map progress to status
    const schools = schoolsResult.rows.map(r => {
      const progress = Math.round(parseFloat(r.avg_progress) || 0);
      let status = 'em_dia';
      if (progress < 20) status = 'critico';
      else if (progress < 40) status = 'atencao';
      return {
        id: r.id,
        name: r.name,
        status,
        progress,
      };
    });

    return {
      total_schools: schoolsResult.rows.length,
      total_visits: 0, // Would need a visits table
      avg_progress: Math.round(avgProgress),
      schools,
    };
  }

  async getArticulatorActivities(userId: string, editionYear = 2026): Promise<Array<{
    id: string;
    type: string;
    title: string;
    school_name?: string;
    date: string;
    status: string;
    notes?: string;
  }>> {
    // Get articulator data
    const artResult = await query<{ id: string }>(
      `SELECT id FROM enrollment.articulators WHERE user_id = $1 AND edition_year = $2`,
      [userId, editionYear]
    );

    if (artResult.rows.length === 0) return [];

    // For now, return empty array as activities table doesn't exist
    // This would be populated when activities/visits table is created
    return [];
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // Distributor Reports
  // ═══════════════════════════════════════════════════════════════════════════

  async getDistributorReport(userId: string, editionYear = 2026): Promise<{
    total_municipalities: number;
    total_schools: number;
    total_students: number;
    avg_progress: number;
    energy_savings_kwh: number;
    municipalities: Array<{
      id: string;
      name: string;
      schools_count: number;
      progress: number;
      energy_reduction: number;
    }>;
  } | null> {
    // Get distributor admin data
    const distResult = await query<{ distributor_id: string }>(
      `SELECT distributor_id FROM enrollment.distributor_admins WHERE user_id = $1 AND edition_year = $2`,
      [userId, editionYear]
    );

    if (distResult.rows.length === 0) return null;
    const distributorId = distResult.rows[0].distributor_id;

    // Get summary stats
    const statsResult = await query<{
      total_municipalities: string;
      total_schools: string;
      total_students: string;
    }>(
      `SELECT
        COUNT(DISTINCT m.id)::text as total_municipalities,
        COUNT(DISTINCT sch.id)::text as total_schools,
        COUNT(DISTINCT s.id)::text as total_students
       FROM enrollment.distributors d
       JOIN enrollment.municipalities m ON m.distributor_id = d.id
       LEFT JOIN enrollment.schools sch ON sch.municipality_id = m.id AND sch.distributor_id = d.id
       LEFT JOIN enrollment.students s ON s.school_id = sch.id AND s.edition_year = $2
       WHERE d.id = $1`,
      [distributorId, editionYear]
    );

    // Get average progress
    const progressResult = await query<{ avg_progress: string }>(
      `SELECT COALESCE(AVG(
        CASE WHEN pp.total_contents > 0
        THEN (pp.completed_contents::float / pp.total_contents::float * 100)
        ELSE 0 END
      ), 0)::text as avg_progress
       FROM pedagogy.path_progress pp
       JOIN enrollment.students s ON s.id = pp.student_id
       JOIN enrollment.schools sch ON sch.id = s.school_id
       WHERE sch.distributor_id = $1 AND s.edition_year = $2`,
      [distributorId, editionYear]
    );

    // Get municipalities with stats
    const municipalitiesResult = await query<{
      id: string;
      name: string;
      schools_count: string;
      avg_progress: string;
    }>(
      `SELECT
        m.id,
        m.name,
        COUNT(DISTINCT sch.id)::text as schools_count,
        COALESCE(AVG(
          CASE WHEN pp.total_contents > 0
          THEN (pp.completed_contents::float / pp.total_contents::float * 100)
          ELSE 0 END
        ), 0)::text as avg_progress
       FROM enrollment.municipalities m
       LEFT JOIN enrollment.schools sch ON sch.municipality_id = m.id
       LEFT JOIN enrollment.students s ON s.school_id = sch.id AND s.edition_year = $2
       LEFT JOIN pedagogy.path_progress pp ON pp.student_id = s.id
       WHERE m.distributor_id = $1
       GROUP BY m.id, m.name
       ORDER BY m.name
       LIMIT 20`,
      [distributorId, editionYear]
    );

    const stats = statsResult.rows[0];

    return {
      total_municipalities: parseInt(stats.total_municipalities, 10),
      total_schools: parseInt(stats.total_schools, 10),
      total_students: parseInt(stats.total_students, 10),
      avg_progress: Math.round(parseFloat(progressResult.rows[0]?.avg_progress) || 0),
      energy_savings_kwh: 0, // Would need energy data table
      municipalities: municipalitiesResult.rows.map(r => ({
        id: r.id,
        name: r.name,
        schools_count: parseInt(r.schools_count, 10),
        progress: Math.round(parseFloat(r.avg_progress) || 0),
        energy_reduction: 0, // Would need energy data
      })),
    };
  }

  async getEnergyData(userId: string, editionYear = 2026): Promise<{
    total_schools_with_data: number;
    avg_consumption_kwh: number;
    avg_reduction_percent: number;
    total_savings_kwh: number;
    municipalities: Array<{
      name: string;
      consumption: number;
      reduction: number;
    }>;
    top_schools: Array<{
      name: string;
      savings_kwh: number;
      reduction_percent: number;
    }>;
  } | null> {
    // Get distributor admin data
    const distResult = await query<{ distributor_id: string }>(
      `SELECT distributor_id FROM enrollment.distributor_admins WHERE user_id = $1 AND edition_year = $2`,
      [userId, editionYear]
    );

    if (distResult.rows.length === 0) return null;

    // For now return empty/zero data as energy tables don't exist yet
    // This would be populated when energy consumption tables are added
    return {
      total_schools_with_data: 0,
      avg_consumption_kwh: 0,
      avg_reduction_percent: 0,
      total_savings_kwh: 0,
      municipalities: [],
      top_schools: [],
    };
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // Event Logging
  // ═══════════════════════════════════════════════════════════════════════════

  async logEvent(data: {
    event_type: string;
    event_name: string;
    user_id?: string;
    student_id?: string;
    school_id?: string;
    exam_id?: string;
    content_id?: string;
    payload?: Record<string, unknown>;
    ip_address?: string;
    user_agent?: string;
  }): Promise<void> {
    await query(
      `INSERT INTO analytics.event_log
       (event_type, event_name, user_id, student_id, school_id, exam_id, content_id, payload, ip_address, user_agent)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
      [
        data.event_type, data.event_name, data.user_id, data.student_id,
        data.school_id, data.exam_id, data.content_id,
        JSON.stringify(data.payload || {}), data.ip_address, data.user_agent
      ]
    );
  }
}

export const analyticsService = new AnalyticsService();
