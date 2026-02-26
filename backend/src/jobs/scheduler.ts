import { Queue, Worker } from 'bullmq';
import { env } from '../config/env.js';
import { query } from '../config/database.js';

// BullMQ connection
const connection = {
  host: env.REDIS_HOST,
  port: env.REDIS_PORT,
  password: env.REDIS_PASSWORD,
};

// Scheduler Queue for recurring jobs
export const schedulerQueue = new Queue('scheduler', { connection });

// ═══════════════════════════════════════════════════════════════════════════
// JOB DEFINITIONS
// ═══════════════════════════════════════════════════════════════════════════

interface JobResult {
  success: boolean;
  message: string;
  rowsAffected?: number;
}

// Hourly Metrics Aggregation
async function aggregateHourlyMetrics(): Promise<JobResult> {
  const hour = new Date();
  hour.setMinutes(0, 0, 0);

  const result = await query(
    `INSERT INTO analytics.hourly_metrics
     (hour, metric_type, dimension, dimension_value, value, edition_year)
     SELECT
       $1::timestamp as hour,
       'active_students' as metric_type,
       'total' as dimension,
       'all' as dimension_value,
       COUNT(DISTINCT s.user_id)::numeric as value,
       2026 as edition_year
     FROM enrollment.students s
     WHERE s.status = 'active' AND s.edition_year = 2026

     UNION ALL

     SELECT
       $1::timestamp,
       'submissions' as metric_type,
       'total' as dimension,
       'all' as dimension_value,
       COUNT(*)::numeric as value,
       2026
     FROM assessment.submissions
     WHERE submitted_at >= $1::timestamp - INTERVAL '1 hour'
       AND submitted_at < $1::timestamp
       AND edition_year = 2026

     UNION ALL

     SELECT
       $1::timestamp,
       'active_students' as metric_type,
       'state' as dimension,
       sch.state_code as dimension_value,
       COUNT(DISTINCT s.user_id)::numeric as value,
       2026
     FROM enrollment.students s
     JOIN enrollment.schools sch ON sch.id = s.school_id
     WHERE s.status = 'active' AND s.edition_year = 2026
     GROUP BY sch.state_code

     ON CONFLICT (hour, metric_type, dimension, dimension_value, edition_year)
     DO UPDATE SET value = EXCLUDED.value, updated_at = NOW()`,
    [hour]
  );

  return {
    success: true,
    message: `Hourly metrics aggregated for ${hour.toISOString()}`,
    rowsAffected: result.rowCount || 0,
  };
}

// Daily Metrics Aggregation
async function aggregateDailyMetrics(): Promise<JobResult> {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const result = await query(
    `INSERT INTO analytics.daily_metrics
     (date, metric_type, dimension, dimension_value, value, edition_year)
     SELECT
       $1::date as date,
       'total_students' as metric_type,
       'total' as dimension,
       'all' as dimension_value,
       COUNT(*)::numeric as value,
       2026 as edition_year
     FROM enrollment.students
     WHERE edition_year = 2026

     UNION ALL

     SELECT
       $1::date,
       'active_students' as metric_type,
       'total' as dimension,
       'all' as dimension_value,
       COUNT(*)::numeric,
       2026
     FROM enrollment.students
     WHERE status = 'active' AND edition_year = 2026

     UNION ALL

     SELECT
       $1::date,
       'completed_students' as metric_type,
       'total' as dimension,
       'all' as dimension_value,
       COUNT(*)::numeric,
       2026
     FROM enrollment.students
     WHERE status = 'completed' AND edition_year = 2026

     UNION ALL

     SELECT
       $1::date,
       'total_teachers' as metric_type,
       'total' as dimension,
       'all' as dimension_value,
       COUNT(*)::numeric,
       2026
     FROM enrollment.teachers
     WHERE active = true AND edition_year = 2026

     UNION ALL

     SELECT
       $1::date,
       'total_schools' as metric_type,
       'total' as dimension,
       'all' as dimension_value,
       COUNT(*)::numeric,
       2026
     FROM enrollment.schools
     WHERE active = true

     UNION ALL

     SELECT
       $1::date,
       'submissions_today' as metric_type,
       'total' as dimension,
       'all' as dimension_value,
       COUNT(*)::numeric,
       2026
     FROM assessment.submissions
     WHERE DATE(submitted_at) = $1::date AND edition_year = 2026

     UNION ALL

     SELECT
       $1::date,
       'avg_score' as metric_type,
       'total' as dimension,
       'all' as dimension_value,
       COALESCE(AVG(percentage), 0)::numeric,
       2026
     FROM assessment.submissions
     WHERE status = 'graded' AND edition_year = 2026

     UNION ALL

     -- By state
     SELECT
       $1::date,
       'total_students' as metric_type,
       'state' as dimension,
       sch.state_code as dimension_value,
       COUNT(*)::numeric,
       2026
     FROM enrollment.students s
     JOIN enrollment.schools sch ON sch.id = s.school_id
     WHERE s.edition_year = 2026
     GROUP BY sch.state_code

     UNION ALL

     -- By distributor
     SELECT
       $1::date,
       'total_students' as metric_type,
       'distributor' as dimension,
       d.id::text as dimension_value,
       COUNT(*)::numeric,
       2026
     FROM enrollment.students s
     JOIN enrollment.schools sch ON sch.id = s.school_id
     JOIN enrollment.distributors d ON d.id = sch.distributor_id
     WHERE s.edition_year = 2026
     GROUP BY d.id

     ON CONFLICT (date, metric_type, dimension, dimension_value, edition_year)
     DO UPDATE SET value = EXCLUDED.value, updated_at = NOW()`,
    [today]
  );

  return {
    success: true,
    message: `Daily metrics aggregated for ${today.toISOString().split('T')[0]}`,
    rowsAffected: result.rowCount || 0,
  };
}

// Rankings Calculation
async function calculateRankings(): Promise<JobResult> {
  // Clear old rankings for today
  await query(
    `DELETE FROM analytics.rankings WHERE DATE(calculated_at) = CURRENT_DATE AND edition_year = 2026`
  );

  // Student rankings - National
  await query(
    `INSERT INTO analytics.rankings
     (ranking_type, scope, scope_id, entity_type, entity_id, position, score, metadata, edition_year)
     SELECT
       'overall' as ranking_type,
       'national' as scope,
       'BR' as scope_id,
       'student' as entity_type,
       s.user_id as entity_id,
       ROW_NUMBER() OVER (ORDER BY COALESCE(s.final_score, 0) DESC) as position,
       COALESCE(s.final_score, 0)::numeric as score,
       jsonb_build_object(
         'name', u.full_name,
         'school', sch.name,
         'state', sch.state_code,
         'grade', s.grade_level
       ) as metadata,
       2026 as edition_year
     FROM enrollment.students s
     JOIN auth.users u ON u.id = s.user_id
     JOIN enrollment.schools sch ON sch.id = s.school_id
     WHERE s.edition_year = 2026 AND s.status IN ('active', 'completed')
     ORDER BY s.final_score DESC NULLS LAST
     LIMIT 1000`
  );

  // Student rankings - By State
  await query(
    `INSERT INTO analytics.rankings
     (ranking_type, scope, scope_id, entity_type, entity_id, position, score, metadata, edition_year)
     SELECT
       'overall' as ranking_type,
       'state' as scope,
       sch.state_code as scope_id,
       'student' as entity_type,
       s.user_id as entity_id,
       ROW_NUMBER() OVER (PARTITION BY sch.state_code ORDER BY COALESCE(s.final_score, 0) DESC) as position,
       COALESCE(s.final_score, 0)::numeric as score,
       jsonb_build_object(
         'name', u.full_name,
         'school', sch.name,
         'grade', s.grade_level
       ) as metadata,
       2026
     FROM enrollment.students s
     JOIN auth.users u ON u.id = s.user_id
     JOIN enrollment.schools sch ON sch.id = s.school_id
     WHERE s.edition_year = 2026 AND s.status IN ('active', 'completed')`
  );

  // School rankings - National
  await query(
    `INSERT INTO analytics.rankings
     (ranking_type, scope, scope_id, entity_type, entity_id, position, score, metadata, edition_year)
     SELECT
       'overall' as ranking_type,
       'national' as scope,
       'BR' as scope_id,
       'school' as entity_type,
       sch.id as entity_id,
       ROW_NUMBER() OVER (ORDER BY AVG(COALESCE(s.final_score, 0)) DESC) as position,
       AVG(COALESCE(s.final_score, 0))::numeric as score,
       jsonb_build_object(
         'name', sch.name,
         'city', sch.city,
         'state', sch.state_code,
         'student_count', COUNT(s.id)
       ) as metadata,
       2026
     FROM enrollment.schools sch
     JOIN enrollment.students s ON s.school_id = sch.id AND s.edition_year = 2026
     WHERE sch.active = true
     GROUP BY sch.id, sch.name, sch.city, sch.state_code
     HAVING COUNT(s.id) > 0
     ORDER BY AVG(COALESCE(s.final_score, 0)) DESC
     LIMIT 500`
  );

  const countResult = await query<{ count: string }>(
    `SELECT COUNT(*) FROM analytics.rankings WHERE DATE(calculated_at) = CURRENT_DATE AND edition_year = 2026`
  );

  return {
    success: true,
    message: 'Rankings calculated successfully',
    rowsAffected: parseInt(countResult.rows[0].count, 10),
  };
}

// KPI Snapshots
async function captureKpiSnapshots(): Promise<JobResult> {
  const result = await query(
    `INSERT INTO analytics.kpi_snapshots
     (snapshot_type, period_start, period_end, kpi_data, edition_year)
     SELECT
       'daily' as snapshot_type,
       CURRENT_DATE as period_start,
       CURRENT_DATE as period_end,
       jsonb_build_object(
         'total_users', (SELECT COUNT(*) FROM auth.users WHERE role IN ('student', 'teacher')),
         'total_students', (SELECT COUNT(*) FROM enrollment.students WHERE edition_year = 2026),
         'active_students', (SELECT COUNT(*) FROM enrollment.students WHERE edition_year = 2026 AND status = 'active'),
         'completed_students', (SELECT COUNT(*) FROM enrollment.students WHERE edition_year = 2026 AND status = 'completed'),
         'total_teachers', (SELECT COUNT(*) FROM enrollment.teachers WHERE edition_year = 2026 AND active = true),
         'total_schools', (SELECT COUNT(*) FROM enrollment.schools WHERE active = true),
         'total_submissions', (SELECT COUNT(*) FROM assessment.submissions WHERE edition_year = 2026),
         'graded_submissions', (SELECT COUNT(*) FROM assessment.submissions WHERE edition_year = 2026 AND status = 'graded'),
         'avg_score', (SELECT COALESCE(AVG(percentage), 0) FROM assessment.submissions WHERE edition_year = 2026 AND status = 'graded'),
         'pass_rate', (SELECT COALESCE(AVG(CASE WHEN passed THEN 100 ELSE 0 END), 0) FROM assessment.submissions WHERE edition_year = 2026 AND status = 'graded'),
         'content_completion_rate', (SELECT COALESCE(AVG(CASE WHEN pp.total_contents > 0 THEN pp.completed_contents::float / pp.total_contents * 100 ELSE 0 END), 0) FROM pedagogy.path_progress pp),
         'badges_awarded', (SELECT COUNT(*) FROM pedagogy.student_badges),
         'enrollment_requests_pending', (SELECT COUNT(*) FROM enrollment.student_enrollment_requests WHERE status = 'pending')
       ) as kpi_data,
       2026 as edition_year
     ON CONFLICT (snapshot_type, period_start, period_end, edition_year)
     DO UPDATE SET kpi_data = EXCLUDED.kpi_data, created_at = NOW()`
  );

  return {
    success: true,
    message: 'KPI snapshot captured',
    rowsAffected: result.rowCount || 0,
  };
}

// State Summary Refresh
async function refreshStateSummary(): Promise<JobResult> {
  // Clear and repopulate
  await query(`DELETE FROM analytics.state_summary WHERE edition_year = 2026`);

  const result = await query(
    `INSERT INTO analytics.state_summary
     (state_code, total_schools, total_students, total_teachers, active_students, completed_students, avg_score, avg_progress, edition_year)
     SELECT
       sch.state_code,
       COUNT(DISTINCT sch.id) as total_schools,
       COUNT(DISTINCT s.id) as total_students,
       COUNT(DISTINCT t.id) as total_teachers,
       COUNT(DISTINCT CASE WHEN s.status = 'active' THEN s.id END) as active_students,
       COUNT(DISTINCT CASE WHEN s.status = 'completed' THEN s.id END) as completed_students,
       COALESCE(AVG(sub.percentage), 0) as avg_score,
       COALESCE(AVG(
         CASE WHEN pp.total_contents > 0
         THEN pp.completed_contents::float / pp.total_contents * 100
         ELSE 0 END
       ), 0) as avg_progress,
       2026 as edition_year
     FROM enrollment.schools sch
     LEFT JOIN enrollment.students s ON s.school_id = sch.id AND s.edition_year = 2026
     LEFT JOIN enrollment.teachers t ON t.school_id = sch.id AND t.edition_year = 2026
     LEFT JOIN assessment.submissions sub ON sub.student_id = s.user_id AND sub.status = 'graded'
     LEFT JOIN pedagogy.path_progress pp ON pp.student_id = s.id
     WHERE sch.active = true
     GROUP BY sch.state_code`
  );

  return {
    success: true,
    message: 'State summary refreshed',
    rowsAffected: result.rowCount || 0,
  };
}

// Distributor Summary Refresh
async function refreshDistributorSummary(): Promise<JobResult> {
  await query(`DELETE FROM analytics.distributor_summary WHERE edition_year = 2026`);

  const result = await query(
    `INSERT INTO analytics.distributor_summary
     (distributor_id, total_municipalities, total_schools, total_students, total_teachers, active_students, avg_score, avg_progress, edition_year)
     SELECT
       d.id as distributor_id,
       COUNT(DISTINCT m.id) as total_municipalities,
       COUNT(DISTINCT sch.id) as total_schools,
       COUNT(DISTINCT s.id) as total_students,
       COUNT(DISTINCT t.id) as total_teachers,
       COUNT(DISTINCT CASE WHEN s.status = 'active' THEN s.id END) as active_students,
       COALESCE(AVG(sub.percentage), 0) as avg_score,
       COALESCE(AVG(
         CASE WHEN pp.total_contents > 0
         THEN pp.completed_contents::float / pp.total_contents * 100
         ELSE 0 END
       ), 0) as avg_progress,
       2026 as edition_year
     FROM enrollment.distributors d
     LEFT JOIN enrollment.municipalities m ON m.distributor_id = d.id
     LEFT JOIN enrollment.schools sch ON sch.distributor_id = d.id
     LEFT JOIN enrollment.students s ON s.school_id = sch.id AND s.edition_year = 2026
     LEFT JOIN enrollment.teachers t ON t.school_id = sch.id AND t.edition_year = 2026
     LEFT JOIN assessment.submissions sub ON sub.student_id = s.user_id AND sub.status = 'graded'
     LEFT JOIN pedagogy.path_progress pp ON pp.student_id = s.id
     WHERE d.active = true
     GROUP BY d.id`
  );

  return {
    success: true,
    message: 'Distributor summary refreshed',
    rowsAffected: result.rowCount || 0,
  };
}

// ═══════════════════════════════════════════════════════════════════════════
// WORKER
// ═══════════════════════════════════════════════════════════════════════════

export function startSchedulerWorker() {
  const worker = new Worker('scheduler', async (job) => {
    console.log(`[Scheduler] Running job: ${job.name}`);

    switch (job.name) {
      case 'hourly-metrics':
        return await aggregateHourlyMetrics();
      case 'daily-metrics':
        return await aggregateDailyMetrics();
      case 'calculate-rankings':
        return await calculateRankings();
      case 'kpi-snapshots':
        return await captureKpiSnapshots();
      case 'refresh-state-summary':
        return await refreshStateSummary();
      case 'refresh-distributor-summary':
        return await refreshDistributorSummary();
      case 'all-aggregations':
        // Run all aggregation jobs
        const results = {
          hourly: await aggregateHourlyMetrics(),
          daily: await aggregateDailyMetrics(),
          rankings: await calculateRankings(),
          kpi: await captureKpiSnapshots(),
          state: await refreshStateSummary(),
          distributor: await refreshDistributorSummary(),
        };
        return { success: true, results };
      default:
        throw new Error(`Unknown job: ${job.name}`);
    }
  }, { connection, concurrency: 1 });

  worker.on('completed', (job, result) => {
    console.log(`[Scheduler] Job ${job.name} completed:`, result);
  });

  worker.on('failed', (job, error) => {
    console.error(`[Scheduler] Job ${job?.name} failed:`, error);
  });

  return worker;
}

// ═══════════════════════════════════════════════════════════════════════════
// SCHEDULE SETUP
// ═══════════════════════════════════════════════════════════════════════════

export async function setupScheduledJobs() {
  // Remove existing repeatable jobs
  const repeatableJobs = await schedulerQueue.getRepeatableJobs();
  for (const job of repeatableJobs) {
    await schedulerQueue.removeRepeatableByKey(job.key);
  }

  // Hourly metrics - every hour at minute 5
  await schedulerQueue.add('hourly-metrics', {}, {
    repeat: { pattern: '5 * * * *' }, // At 5 minutes past every hour
    removeOnComplete: 100,
    removeOnFail: 50,
  });

  // Daily metrics - every day at 00:10
  await schedulerQueue.add('daily-metrics', {}, {
    repeat: { pattern: '10 0 * * *' }, // At 00:10 every day
    removeOnComplete: 100,
    removeOnFail: 50,
  });

  // Rankings - every 6 hours
  await schedulerQueue.add('calculate-rankings', {}, {
    repeat: { pattern: '0 */6 * * *' }, // Every 6 hours
    removeOnComplete: 100,
    removeOnFail: 50,
  });

  // KPI Snapshots - every day at 23:55
  await schedulerQueue.add('kpi-snapshots', {}, {
    repeat: { pattern: '55 23 * * *' }, // At 23:55 every day
    removeOnComplete: 100,
    removeOnFail: 50,
  });

  // State Summary - every 2 hours
  await schedulerQueue.add('refresh-state-summary', {}, {
    repeat: { pattern: '15 */2 * * *' }, // At 15 minutes past every 2 hours
    removeOnComplete: 100,
    removeOnFail: 50,
  });

  // Distributor Summary - every 2 hours
  await schedulerQueue.add('refresh-distributor-summary', {}, {
    repeat: { pattern: '20 */2 * * *' }, // At 20 minutes past every 2 hours
    removeOnComplete: 100,
    removeOnFail: 50,
  });

  console.log('[Scheduler] Scheduled jobs configured');
}

// Run all jobs immediately (useful for initial setup or manual trigger)
export async function runAllJobsNow() {
  await schedulerQueue.add('all-aggregations', {}, {
    removeOnComplete: true,
    removeOnFail: true,
  });
}
