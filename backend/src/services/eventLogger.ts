import { query } from '../config/database.js';
import { Queue } from 'bullmq';
import { env } from '../config/env.js';

// BullMQ connection for async event logging
const connection = {
  host: env.REDIS_HOST,
  port: env.REDIS_PORT,
  password: env.REDIS_PASSWORD,
};

export const eventQueue = new Queue('events', { connection });

// Event types for type safety
export type EventType =
  | 'auth'
  | 'enrollment'
  | 'assessment'
  | 'pedagogy'
  | 'analytics'
  | 'admin'
  | 'system';

export type EventName =
  // Auth events
  | 'user.login'
  | 'user.logout'
  | 'user.register'
  | 'user.password_reset_request'
  | 'user.password_reset_complete'
  | 'user.email_verified'
  | 'user.session_created'
  | 'user.session_expired'
  // Enrollment events
  | 'student.enrolled'
  | 'student.enrollment_request'
  | 'student.enrollment_approved'
  | 'student.enrollment_rejected'
  | 'teacher.enrolled'
  | 'school.enrolled'
  | 'school.enrollment_request'
  // Assessment events
  | 'exam.started'
  | 'exam.submitted'
  | 'exam.graded'
  | 'exam.draft_saved'
  | 'exam.time_expired'
  | 'exam.locked'
  | 'exam.unlocked'
  // Pedagogy events
  | 'content.viewed'
  | 'content.completed'
  | 'module.started'
  | 'module.completed'
  | 'path.started'
  | 'path.completed'
  | 'badge.earned'
  // Analytics events
  | 'report.generated'
  | 'report.exported'
  | 'dashboard.viewed'
  // Admin events
  | 'admin.user_created'
  | 'admin.user_updated'
  | 'admin.user_deleted'
  | 'admin.content_created'
  | 'admin.content_updated'
  | 'admin.exam_created'
  | 'admin.exam_published'
  // System events
  | 'system.error'
  | 'system.warning'
  | 'system.job_completed'
  | 'system.job_failed';

export interface EventData {
  event_type: EventType;
  event_name: EventName;
  user_id?: string;
  student_id?: string;
  school_id?: string;
  exam_id?: string;
  content_id?: string;
  submission_id?: string;
  payload?: Record<string, unknown>;
  ip_address?: string;
  user_agent?: string;
}

class EventLogger {
  // Log event synchronously (for critical events)
  async log(data: EventData): Promise<void> {
    try {
      await query(
        `INSERT INTO analytics.event_log
         (event_type, event_name, user_id, student_id, school_id, exam_id, content_id, payload, ip_address, user_agent, edition_year)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, 2026)`,
        [
          data.event_type,
          data.event_name,
          data.user_id,
          data.student_id,
          data.school_id,
          data.exam_id,
          data.content_id,
          JSON.stringify(data.payload || {}),
          data.ip_address,
          data.user_agent,
        ]
      );
    } catch (error) {
      console.error('[EventLogger] Failed to log event:', error);
      // Don't throw - event logging should not break the main flow
    }
  }

  // Log event asynchronously (for non-critical events)
  async logAsync(data: EventData): Promise<void> {
    try {
      await eventQueue.add('log-event', data, {
        removeOnComplete: 1000,
        removeOnFail: 500,
        attempts: 3,
        backoff: { type: 'exponential', delay: 1000 },
      });
    } catch (error) {
      console.error('[EventLogger] Failed to queue event:', error);
      // Fallback to sync logging
      await this.log(data);
    }
  }

  // Convenience methods for common events
  async logLogin(userId: string, ip?: string, userAgent?: string): Promise<void> {
    await this.log({
      event_type: 'auth',
      event_name: 'user.login',
      user_id: userId,
      ip_address: ip,
      user_agent: userAgent,
      payload: { timestamp: new Date().toISOString() },
    });
  }

  async logLogout(userId: string): Promise<void> {
    await this.logAsync({
      event_type: 'auth',
      event_name: 'user.logout',
      user_id: userId,
    });
  }

  async logRegister(userId: string, role: string, ip?: string): Promise<void> {
    await this.log({
      event_type: 'auth',
      event_name: 'user.register',
      user_id: userId,
      ip_address: ip,
      payload: { role },
    });
  }

  async logExamStarted(
    userId: string,
    examId: string,
    submissionId: string,
    ip?: string
  ): Promise<void> {
    await this.log({
      event_type: 'assessment',
      event_name: 'exam.started',
      user_id: userId,
      student_id: userId,
      exam_id: examId,
      submission_id: submissionId,
      ip_address: ip,
      payload: { started_at: new Date().toISOString() },
    });
  }

  async logExamSubmitted(
    userId: string,
    examId: string,
    submissionId: string,
    timeSpent?: number
  ): Promise<void> {
    await this.log({
      event_type: 'assessment',
      event_name: 'exam.submitted',
      user_id: userId,
      student_id: userId,
      exam_id: examId,
      submission_id: submissionId,
      payload: { submitted_at: new Date().toISOString(), time_spent_sec: timeSpent },
    });
  }

  async logExamGraded(
    userId: string,
    examId: string,
    submissionId: string,
    score: number,
    passed: boolean
  ): Promise<void> {
    await this.logAsync({
      event_type: 'assessment',
      event_name: 'exam.graded',
      user_id: userId,
      student_id: userId,
      exam_id: examId,
      submission_id: submissionId,
      payload: { score, passed, graded_at: new Date().toISOString() },
    });
  }

  async logContentViewed(userId: string, contentId: string, moduleId?: string): Promise<void> {
    await this.logAsync({
      event_type: 'pedagogy',
      event_name: 'content.viewed',
      user_id: userId,
      student_id: userId,
      content_id: contentId,
      payload: { module_id: moduleId, viewed_at: new Date().toISOString() },
    });
  }

  async logContentCompleted(userId: string, contentId: string, moduleId?: string): Promise<void> {
    await this.logAsync({
      event_type: 'pedagogy',
      event_name: 'content.completed',
      user_id: userId,
      student_id: userId,
      content_id: contentId,
      payload: { module_id: moduleId, completed_at: new Date().toISOString() },
    });
  }

  async logBadgeEarned(userId: string, badgeId: string, badgeName: string): Promise<void> {
    await this.log({
      event_type: 'pedagogy',
      event_name: 'badge.earned',
      user_id: userId,
      student_id: userId,
      payload: { badge_id: badgeId, badge_name: badgeName, earned_at: new Date().toISOString() },
    });
  }

  async logEnrollmentRequest(
    userId: string,
    schoolId: string,
    teacherId?: string
  ): Promise<void> {
    await this.log({
      event_type: 'enrollment',
      event_name: 'student.enrollment_request',
      user_id: userId,
      school_id: schoolId,
      payload: { teacher_id: teacherId, requested_at: new Date().toISOString() },
    });
  }

  async logEnrollmentApproved(
    userId: string,
    schoolId: string,
    approvedBy: string
  ): Promise<void> {
    await this.log({
      event_type: 'enrollment',
      event_name: 'student.enrollment_approved',
      user_id: userId,
      school_id: schoolId,
      payload: { approved_by: approvedBy, approved_at: new Date().toISOString() },
    });
  }

  async logDashboardViewed(userId: string, dashboardType: string): Promise<void> {
    await this.logAsync({
      event_type: 'analytics',
      event_name: 'dashboard.viewed',
      user_id: userId,
      payload: { dashboard_type: dashboardType, viewed_at: new Date().toISOString() },
    });
  }

  async logSystemError(error: Error, context?: Record<string, unknown>): Promise<void> {
    await this.log({
      event_type: 'system',
      event_name: 'system.error',
      payload: {
        error_name: error.name,
        error_message: error.message,
        error_stack: error.stack,
        context,
        timestamp: new Date().toISOString(),
      },
    });
  }
}

export const eventLogger = new EventLogger();
