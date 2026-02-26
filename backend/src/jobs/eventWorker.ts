import { Worker } from 'bullmq';
import { query } from '../config/database.js';
import { env } from '../config/env.js';
import type { EventData } from '../services/eventLogger.js';

// BullMQ connection
const connection = {
  host: env.REDIS_HOST,
  port: env.REDIS_PORT,
  password: env.REDIS_PASSWORD,
};

export function startEventWorker() {
  const worker = new Worker('events', async (job) => {
    const data = job.data as EventData;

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

      return { success: true, event: data.event_name };
    } catch (error) {
      console.error('[EventWorker] Failed to log event:', error);
      throw error;
    }
  }, { connection, concurrency: 20 });

  worker.on('completed', (job) => {
    // Silent completion - events are logged successfully
  });

  worker.on('failed', (job, error) => {
    console.error(`[EventWorker] Event ${job?.data.event_name} failed:`, error.message);
  });

  return worker;
}
