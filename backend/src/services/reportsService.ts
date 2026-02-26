import { query } from '../config/database.js';
import { eventLogger } from './eventLogger.js';

export type ReportType =
  | 'student_performance'
  | 'class_performance'
  | 'school_performance'
  | 'state_performance'
  | 'distributor_performance'
  | 'exam_results'
  | 'content_engagement'
  | 'enrollment_summary';

export type ReportFormat = 'json' | 'csv' | 'pdf';

export interface ReportRequest {
  report_type: ReportType;
  format: ReportFormat;
  filters?: {
    edition_year?: number;
    state_code?: string;
    distributor_id?: string;
    school_id?: string;
    teacher_id?: string;
    grade_level?: string;
    date_from?: string;
    date_to?: string;
  };
  requested_by: string;
}

export interface ReportResult {
  id: string;
  report_type: ReportType;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  format: ReportFormat;
  data?: unknown;
  file_url?: string;
  error?: string;
  created_at: string;
  completed_at?: string;
}

class ReportsService {
  async generateReport(request: ReportRequest): Promise<ReportResult> {
    const editionYear = request.filters?.edition_year || 2026;

    // Create report record
    const reportResult = await query<{ id: string; created_at: string }>(
      `INSERT INTO analytics.reports
       (report_type, format, filters, status, requested_by, edition_year)
       VALUES ($1, $2, $3, 'processing', $4, $5)
       RETURNING id, created_at`,
      [
        request.report_type,
        request.format,
        JSON.stringify(request.filters || {}),
        request.requested_by,
        editionYear,
      ]
    );

    const reportId = reportResult.rows[0].id;
    const createdAt = reportResult.rows[0].created_at;

    try {
      // Generate report data based on type
      let data: unknown;

      switch (request.report_type) {
        case 'student_performance':
          data = await this.generateStudentPerformanceReport(request.filters);
          break;
        case 'class_performance':
          data = await this.generateClassPerformanceReport(request.filters);
          break;
        case 'school_performance':
          data = await this.generateSchoolPerformanceReport(request.filters);
          break;
        case 'state_performance':
          data = await this.generateStatePerformanceReport(request.filters);
          break;
        case 'distributor_performance':
          data = await this.generateDistributorPerformanceReport(request.filters);
          break;
        case 'exam_results':
          data = await this.generateExamResultsReport(request.filters);
          break;
        case 'content_engagement':
          data = await this.generateContentEngagementReport(request.filters);
          break;
        case 'enrollment_summary':
          data = await this.generateEnrollmentSummaryReport(request.filters);
          break;
        default:
          throw new Error(`Unknown report type: ${request.report_type}`);
      }

      // Update report with data
      await query(
        `UPDATE analytics.reports
         SET status = 'completed', report_data = $1, completed_at = NOW()
         WHERE id = $2`,
        [JSON.stringify(data), reportId]
      );

      // Log event
      await eventLogger.logAsync({
        event_type: 'analytics',
        event_name: 'report.generated',
        user_id: request.requested_by,
        payload: { report_id: reportId, report_type: request.report_type },
      });

      return {
        id: reportId,
        report_type: request.report_type,
        status: 'completed',
        format: request.format,
        data,
        created_at: createdAt,
        completed_at: new Date().toISOString(),
      };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';

      // Update report with error
      await query(
        `UPDATE analytics.reports
         SET status = 'failed', error_message = $1
         WHERE id = $2`,
        [errorMessage, reportId]
      );

      return {
        id: reportId,
        report_type: request.report_type,
        status: 'failed',
        format: request.format,
        error: errorMessage,
        created_at: createdAt,
      };
    }
  }

  async getReport(reportId: string): Promise<ReportResult | null> {
    const result = await query<{
      id: string;
      report_type: ReportType;
      status: string;
      format: ReportFormat;
      report_data: string;
      file_url: string;
      error_message: string;
      created_at: string;
      completed_at: string;
    }>(
      `SELECT id, report_type, status, format, report_data, file_url, error_message, created_at, completed_at
       FROM analytics.reports WHERE id = $1`,
      [reportId]
    );

    if (result.rows.length === 0) return null;

    const row = result.rows[0];
    return {
      id: row.id,
      report_type: row.report_type,
      status: row.status as ReportResult['status'],
      format: row.format,
      data: row.report_data ? JSON.parse(row.report_data) : undefined,
      file_url: row.file_url,
      error: row.error_message,
      created_at: row.created_at,
      completed_at: row.completed_at,
    };
  }

  async listReports(userId: string, limit = 20): Promise<ReportResult[]> {
    const result = await query<{
      id: string;
      report_type: ReportType;
      status: string;
      format: ReportFormat;
      file_url: string;
      error_message: string;
      created_at: string;
      completed_at: string;
    }>(
      `SELECT id, report_type, status, format, file_url, error_message, created_at, completed_at
       FROM analytics.reports
       WHERE requested_by = $1
       ORDER BY created_at DESC
       LIMIT $2`,
      [userId, limit]
    );

    return result.rows.map((row) => ({
      id: row.id,
      report_type: row.report_type,
      status: row.status as ReportResult['status'],
      format: row.format,
      file_url: row.file_url,
      error: row.error_message,
      created_at: row.created_at,
      completed_at: row.completed_at,
    }));
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // REPORT GENERATORS
  // ═══════════════════════════════════════════════════════════════════════════

  private async generateStudentPerformanceReport(filters?: ReportRequest['filters']) {
    const conditions: string[] = ['s.edition_year = $1'];
    const values: unknown[] = [filters?.edition_year || 2026];
    let paramIndex = 2;

    if (filters?.school_id) {
      conditions.push(`s.school_id = $${paramIndex++}`);
      values.push(filters.school_id);
    }
    if (filters?.teacher_id) {
      conditions.push(`s.teacher_id = $${paramIndex++}`);
      values.push(filters.teacher_id);
    }
    if (filters?.grade_level) {
      conditions.push(`s.grade_level = $${paramIndex++}`);
      values.push(filters.grade_level);
    }

    const result = await query(
      `SELECT
        u.full_name as student_name,
        u.email,
        s.grade_level,
        s.class_name,
        sch.name as school_name,
        sch.state_code,
        s.status,
        s.final_score,
        COALESCE(pp.completed_contents, 0) as completed_contents,
        COALESCE(pp.total_contents, 0) as total_contents,
        CASE WHEN pp.total_contents > 0
          THEN ROUND((pp.completed_contents::float / pp.total_contents * 100)::numeric, 1)
          ELSE 0 END as progress_percent,
        COUNT(sub.id) as total_submissions,
        COALESCE(AVG(sub.percentage), 0) as avg_exam_score
       FROM enrollment.students s
       JOIN auth.users u ON u.id = s.user_id
       JOIN enrollment.schools sch ON sch.id = s.school_id
       LEFT JOIN pedagogy.path_progress pp ON pp.student_id = s.id
       LEFT JOIN assessment.submissions sub ON sub.student_id = s.user_id AND sub.status = 'graded'
       WHERE ${conditions.join(' AND ')}
       GROUP BY u.full_name, u.email, s.grade_level, s.class_name, sch.name, sch.state_code,
                s.status, s.final_score, pp.completed_contents, pp.total_contents
       ORDER BY s.final_score DESC NULLS LAST`,
      values
    );

    return {
      generated_at: new Date().toISOString(),
      total_students: result.rows.length,
      students: result.rows,
    };
  }

  private async generateClassPerformanceReport(filters?: ReportRequest['filters']) {
    const conditions: string[] = ['s.edition_year = $1'];
    const values: unknown[] = [filters?.edition_year || 2026];
    let paramIndex = 2;

    if (filters?.school_id) {
      conditions.push(`s.school_id = $${paramIndex++}`);
      values.push(filters.school_id);
    }
    if (filters?.teacher_id) {
      conditions.push(`s.teacher_id = $${paramIndex++}`);
      values.push(filters.teacher_id);
    }

    const result = await query(
      `SELECT
        s.class_name,
        s.grade_level,
        sch.name as school_name,
        COUNT(DISTINCT s.id) as student_count,
        COUNT(DISTINCT CASE WHEN s.status = 'completed' THEN s.id END) as completed_count,
        AVG(s.final_score) as avg_score,
        MIN(s.final_score) as min_score,
        MAX(s.final_score) as max_score,
        COALESCE(AVG(
          CASE WHEN pp.total_contents > 0
          THEN pp.completed_contents::float / pp.total_contents * 100
          ELSE 0 END
        ), 0) as avg_progress
       FROM enrollment.students s
       JOIN enrollment.schools sch ON sch.id = s.school_id
       LEFT JOIN pedagogy.path_progress pp ON pp.student_id = s.id
       WHERE ${conditions.join(' AND ')}
       GROUP BY s.class_name, s.grade_level, sch.name
       ORDER BY sch.name, s.grade_level, s.class_name`,
      values
    );

    return {
      generated_at: new Date().toISOString(),
      total_classes: result.rows.length,
      classes: result.rows,
    };
  }

  private async generateSchoolPerformanceReport(filters?: ReportRequest['filters']) {
    const conditions: string[] = ['s.edition_year = $1'];
    const values: unknown[] = [filters?.edition_year || 2026];
    let paramIndex = 2;

    if (filters?.state_code) {
      conditions.push(`sch.state_code = $${paramIndex++}`);
      values.push(filters.state_code);
    }
    if (filters?.distributor_id) {
      conditions.push(`sch.distributor_id = $${paramIndex++}`);
      values.push(filters.distributor_id);
    }

    const result = await query(
      `SELECT
        sch.id,
        sch.name as school_name,
        sch.city,
        sch.state_code,
        d.name as distributor_name,
        COUNT(DISTINCT s.id) as student_count,
        COUNT(DISTINCT t.id) as teacher_count,
        COUNT(DISTINCT CASE WHEN s.status = 'completed' THEN s.id END) as completed_students,
        ROUND(AVG(s.final_score)::numeric, 1) as avg_score,
        COALESCE(AVG(
          CASE WHEN pp.total_contents > 0
          THEN pp.completed_contents::float / pp.total_contents * 100
          ELSE 0 END
        ), 0) as avg_progress
       FROM enrollment.schools sch
       LEFT JOIN enrollment.students s ON s.school_id = sch.id AND s.edition_year = $1
       LEFT JOIN enrollment.teachers t ON t.school_id = sch.id AND t.edition_year = $1
       LEFT JOIN enrollment.distributors d ON d.id = sch.distributor_id
       LEFT JOIN pedagogy.path_progress pp ON pp.student_id = s.id
       WHERE sch.active = true ${conditions.length > 1 ? 'AND ' + conditions.slice(1).join(' AND ') : ''}
       GROUP BY sch.id, sch.name, sch.city, sch.state_code, d.name
       HAVING COUNT(DISTINCT s.id) > 0
       ORDER BY AVG(s.final_score) DESC NULLS LAST`,
      values
    );

    return {
      generated_at: new Date().toISOString(),
      total_schools: result.rows.length,
      schools: result.rows,
    };
  }

  private async generateStatePerformanceReport(filters?: ReportRequest['filters']) {
    const editionYear = filters?.edition_year || 2026;

    const result = await query(
      `SELECT
        sch.state_code,
        COUNT(DISTINCT sch.id) as school_count,
        COUNT(DISTINCT s.id) as student_count,
        COUNT(DISTINCT t.id) as teacher_count,
        COUNT(DISTINCT CASE WHEN s.status = 'completed' THEN s.id END) as completed_students,
        ROUND(AVG(s.final_score)::numeric, 1) as avg_score,
        ROUND(AVG(sub.percentage)::numeric, 1) as avg_exam_score,
        COALESCE(AVG(
          CASE WHEN pp.total_contents > 0
          THEN pp.completed_contents::float / pp.total_contents * 100
          ELSE 0 END
        ), 0) as avg_progress
       FROM enrollment.schools sch
       LEFT JOIN enrollment.students s ON s.school_id = sch.id AND s.edition_year = $1
       LEFT JOIN enrollment.teachers t ON t.school_id = sch.id AND t.edition_year = $1
       LEFT JOIN assessment.submissions sub ON sub.student_id = s.user_id AND sub.status = 'graded'
       LEFT JOIN pedagogy.path_progress pp ON pp.student_id = s.id
       WHERE sch.active = true
       GROUP BY sch.state_code
       ORDER BY AVG(s.final_score) DESC NULLS LAST`,
      [editionYear]
    );

    return {
      generated_at: new Date().toISOString(),
      total_states: result.rows.length,
      states: result.rows,
    };
  }

  private async generateDistributorPerformanceReport(filters?: ReportRequest['filters']) {
    const editionYear = filters?.edition_year || 2026;

    const result = await query(
      `SELECT
        d.id,
        d.name as distributor_name,
        d.state_code,
        COUNT(DISTINCT sch.id) as school_count,
        COUNT(DISTINCT m.id) as municipality_count,
        COUNT(DISTINCT s.id) as student_count,
        COUNT(DISTINCT CASE WHEN s.status = 'completed' THEN s.id END) as completed_students,
        ROUND(AVG(s.final_score)::numeric, 1) as avg_score,
        COALESCE(AVG(
          CASE WHEN pp.total_contents > 0
          THEN pp.completed_contents::float / pp.total_contents * 100
          ELSE 0 END
        ), 0) as avg_progress
       FROM enrollment.distributors d
       LEFT JOIN enrollment.municipalities m ON m.distributor_id = d.id
       LEFT JOIN enrollment.schools sch ON sch.distributor_id = d.id
       LEFT JOIN enrollment.students s ON s.school_id = sch.id AND s.edition_year = $1
       LEFT JOIN pedagogy.path_progress pp ON pp.student_id = s.id
       WHERE d.active = true
       GROUP BY d.id, d.name, d.state_code
       ORDER BY AVG(s.final_score) DESC NULLS LAST`,
      [editionYear]
    );

    return {
      generated_at: new Date().toISOString(),
      total_distributors: result.rows.length,
      distributors: result.rows,
    };
  }

  private async generateExamResultsReport(filters?: ReportRequest['filters']) {
    const conditions: string[] = ['sub.edition_year = $1'];
    const values: unknown[] = [filters?.edition_year || 2026];
    let paramIndex = 2;

    if (filters?.school_id) {
      conditions.push(`s.school_id = $${paramIndex++}`);
      values.push(filters.school_id);
    }

    const result = await query(
      `SELECT
        e.title as exam_title,
        e.exam_type,
        e.grade_level,
        COUNT(sub.id) as total_submissions,
        COUNT(CASE WHEN sub.status = 'graded' THEN 1 END) as graded_count,
        ROUND(AVG(sub.percentage)::numeric, 1) as avg_score,
        COUNT(CASE WHEN sub.passed = true THEN 1 END) as passed_count,
        ROUND((COUNT(CASE WHEN sub.passed = true THEN 1 END)::float / NULLIF(COUNT(CASE WHEN sub.status = 'graded' THEN 1 END), 0) * 100)::numeric, 1) as pass_rate,
        MIN(sub.percentage) as min_score,
        MAX(sub.percentage) as max_score,
        ROUND(AVG(sub.time_spent_sec / 60.0)::numeric, 1) as avg_time_minutes
       FROM assessment.exams e
       LEFT JOIN assessment.submissions sub ON sub.exam_id = e.id
       LEFT JOIN enrollment.students s ON s.user_id = sub.student_id
       WHERE ${conditions.join(' AND ')}
       GROUP BY e.id, e.title, e.exam_type, e.grade_level
       ORDER BY e.title`,
      values
    );

    return {
      generated_at: new Date().toISOString(),
      total_exams: result.rows.length,
      exams: result.rows,
    };
  }

  private async generateContentEngagementReport(filters?: ReportRequest['filters']) {
    const result = await query(
      `SELECT
        m.title as module_title,
        m.order_index as module_order,
        c.title as content_title,
        c.content_type,
        COUNT(DISTINCT sp.student_id) as unique_views,
        COUNT(DISTINCT CASE WHEN sp.completed = true THEN sp.student_id END) as completions,
        ROUND((COUNT(DISTINCT CASE WHEN sp.completed = true THEN sp.student_id END)::float /
               NULLIF(COUNT(DISTINCT sp.student_id), 0) * 100)::numeric, 1) as completion_rate,
        ROUND(AVG(sp.time_spent_sec / 60.0)::numeric, 1) as avg_time_minutes
       FROM pedagogy.modules m
       JOIN pedagogy.contents c ON c.module_id = m.id
       LEFT JOIN pedagogy.student_progress sp ON sp.content_id = c.id
       GROUP BY m.id, m.title, m.order_index, c.id, c.title, c.content_type
       ORDER BY m.order_index, c.order_index`,
      []
    );

    return {
      generated_at: new Date().toISOString(),
      total_contents: result.rows.length,
      contents: result.rows,
    };
  }

  private async generateEnrollmentSummaryReport(filters?: ReportRequest['filters']) {
    const editionYear = filters?.edition_year || 2026;

    const summaryResult = await query(
      `SELECT
        COUNT(DISTINCT s.id) as total_students,
        COUNT(DISTINCT t.id) as total_teachers,
        COUNT(DISTINCT sch.id) as total_schools,
        COUNT(DISTINCT CASE WHEN s.status = 'active' THEN s.id END) as active_students,
        COUNT(DISTINCT CASE WHEN s.status = 'completed' THEN s.id END) as completed_students,
        COUNT(DISTINCT CASE WHEN s.status = 'enrolled' THEN s.id END) as enrolled_students
       FROM enrollment.students s
       FULL OUTER JOIN enrollment.teachers t ON t.edition_year = $1
       FULL OUTER JOIN enrollment.schools sch ON sch.active = true
       WHERE s.edition_year = $1`,
      [editionYear]
    );

    const pendingRequestsResult = await query(
      `SELECT
        COUNT(*) FILTER (WHERE status = 'pending') as pending_student_requests,
        COUNT(*) FILTER (WHERE status = 'approved') as approved_student_requests,
        COUNT(*) FILTER (WHERE status = 'rejected') as rejected_student_requests
       FROM enrollment.student_enrollment_requests
       WHERE edition_year = $1`,
      [editionYear]
    );

    return {
      generated_at: new Date().toISOString(),
      edition_year: editionYear,
      summary: summaryResult.rows[0],
      enrollment_requests: pendingRequestsResult.rows[0],
    };
  }
}

export const reportsService = new ReportsService();
