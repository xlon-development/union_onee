import { query, transaction } from '../../config/database.js';
import { cache, examLock, redis } from '../../config/redis.js';
import { Queue, Worker } from 'bullmq';
import { eventLogger } from '../../services/eventLogger.js';
import type { Exam, Question, Submission } from '../../types/index.js';
import { env } from '../../config/env.js';

// BullMQ connection
const connection = {
  host: env.REDIS_HOST,
  port: env.REDIS_PORT,
  password: env.REDIS_PASSWORD,
};

// Queues for "Erro Zero" motor
export const submissionQueue = new Queue('exam-submissions', { connection });
export const scoringQueue = new Queue('scoring', { connection });

export class AssessmentService {
  // ═══════════════════════════════════════════════════════════════════════════
  // Question Banks & Questions
  // ═══════════════════════════════════════════════════════════════════════════

  async getQuestionBanks(filters: {
    category?: string;
    grade_level?: string;
    active?: boolean;
    page?: number;
    limit?: number;
  }): Promise<{ banks: unknown[]; total: number }> {
    const conditions: string[] = [];
    const values: unknown[] = [];
    let paramIndex = 1;

    if (filters.category) {
      conditions.push(`category = $${paramIndex++}`);
      values.push(filters.category);
    }

    if (filters.grade_level) {
      conditions.push(`grade_level = $${paramIndex++}`);
      values.push(filters.grade_level);
    }

    if (filters.active !== undefined) {
      conditions.push(`active = $${paramIndex++}`);
      values.push(filters.active);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const countResult = await query<{ count: string }>(
      `SELECT COUNT(*) FROM assessment.question_banks ${whereClause}`,
      values
    );

    const page = filters.page || 1;
    const limit = filters.limit || 20;
    const offset = (page - 1) * limit;

    values.push(limit, offset);

    const result = await query(
      `SELECT qb.*, COUNT(q.id) as question_count
       FROM assessment.question_banks qb
       LEFT JOIN assessment.questions q ON q.bank_id = qb.id AND q.active = true
       ${whereClause}
       GROUP BY qb.id
       ORDER BY qb.title
       LIMIT $${paramIndex++} OFFSET $${paramIndex}`,
      values
    );

    return {
      banks: result.rows,
      total: parseInt(countResult.rows[0].count, 10),
    };
  }

  async createQuestion(data: Partial<Question>): Promise<Question> {
    const result = await query<Question>(
      `INSERT INTO assessment.questions
       (bank_id, type, content, correct_answer, options, points, difficulty, time_limit_sec, explanation, media_url, tags, created_by)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
       RETURNING *`,
      [
        data.bank_id, data.type, JSON.stringify(data.content), JSON.stringify(data.correct_answer),
        data.options ? JSON.stringify(data.options) : null, data.points || 10,
        data.difficulty || 'medium', data.time_limit_sec || 120, data.explanation,
        data.media_url, data.tags || [], data.created_by
      ]
    );

    return result.rows[0];
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // Exams
  // ═══════════════════════════════════════════════════════════════════════════

  async getExams(filters: {
    status?: string;
    exam_type?: string;
    grade_level?: string;
    edition_year?: number;
    page?: number;
    limit?: number;
  }): Promise<{ exams: Exam[]; total: number }> {
    const conditions: string[] = [];
    const values: unknown[] = [];
    let paramIndex = 1;

    if (filters.status) {
      conditions.push(`status = $${paramIndex++}`);
      values.push(filters.status);
    }

    if (filters.exam_type) {
      conditions.push(`exam_type = $${paramIndex++}`);
      values.push(filters.exam_type);
    }

    if (filters.grade_level) {
      conditions.push(`grade_level = $${paramIndex++}`);
      values.push(filters.grade_level);
    }

    if (filters.edition_year) {
      conditions.push(`edition_year = $${paramIndex++}`);
      values.push(filters.edition_year);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const countResult = await query<{ count: string }>(
      `SELECT COUNT(*) FROM assessment.exams ${whereClause}`,
      values
    );

    const page = filters.page || 1;
    const limit = filters.limit || 20;
    const offset = (page - 1) * limit;

    values.push(limit, offset);

    const result = await query<Exam>(
      `SELECT * FROM assessment.exams ${whereClause}
       ORDER BY created_at DESC
       LIMIT $${paramIndex++} OFFSET $${paramIndex}`,
      values
    );

    return {
      exams: result.rows,
      total: parseInt(countResult.rows[0].count, 10),
    };
  }

  async getAvailableExams(studentId: string, gradeLevel: string): Promise<Exam[]> {
    const cacheKey = `available-exams:${gradeLevel}`;
    const cached = await cache.get<Exam[]>(cacheKey);

    if (cached) {
      // Filter out already completed exams
      const completedResult = await query<{ exam_id: string }>(
        `SELECT exam_id FROM assessment.submissions
         WHERE student_id = $1 AND status IN ('submitted', 'graded')`,
        [studentId]
      );
      const completedIds = new Set(completedResult.rows.map(r => r.exam_id));
      return cached.filter(e => !completedIds.has(e.id) || e.allow_retakes);
    }

    const result = await query<Exam>(
      `SELECT * FROM assessment.exams
       WHERE status = 'active'
         AND grade_level = $1
         AND (available_from IS NULL OR available_from <= NOW())
         AND (available_until IS NULL OR available_until >= NOW())
       ORDER BY available_from ASC NULLS LAST`,
      [gradeLevel]
    );

    await cache.set(cacheKey, result.rows, 300); // 5 min cache

    return result.rows;
  }

  async getExamById(examId: string, includeQuestions = false): Promise<Exam & { questions?: Question[] } | null> {
    // Try cache first
    const cached = await cache.get<Exam>(`exam:${examId}`);
    if (cached && !includeQuestions) return cached;

    const examResult = await query<Exam>(
      `SELECT * FROM assessment.exams WHERE id = $1`,
      [examId]
    );

    if (examResult.rows.length === 0) return null;

    const exam = examResult.rows[0];

    if (includeQuestions) {
      const questionsResult = await query<Question & { position: number }>(
        `SELECT q.*, eq.position, eq.points as exam_points
         FROM assessment.exam_questions eq
         JOIN assessment.questions q ON q.id = eq.question_id
         WHERE eq.exam_id = $1
         ORDER BY eq.position`,
        [examId]
      );

      return { ...exam, questions: questionsResult.rows };
    }

    await cache.set(`exam:${examId}`, exam, 3600);
    return exam;
  }

  async createExam(data: Partial<Exam>): Promise<Exam> {
    const result = await query<Exam>(
      `INSERT INTO assessment.exams
       (title, description, instructions, grade_level, edition_year, exam_type, shuffle_questions,
        shuffle_options, time_limit_min, passing_score, allow_retakes, max_retakes, available_from,
        available_until, show_results, show_correct, status, created_by)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18)
       RETURNING *`,
      [
        data.title, data.description, data.instructions, data.grade_level,
        data.edition_year || 2026, data.exam_type, data.shuffle_questions ?? true,
        data.shuffle_options ?? true, data.time_limit_min, data.passing_score || 70,
        data.allow_retakes || false, data.max_retakes || 0, data.available_from,
        data.available_until, data.show_results ?? true, data.show_correct ?? true,
        data.status || 'draft', data.created_by
      ]
    );

    return result.rows[0];
  }

  async addQuestionsToExam(examId: string, questionIds: string[]): Promise<void> {
    let position = 1;

    for (const questionId of questionIds) {
      await query(
        `INSERT INTO assessment.exam_questions (exam_id, question_id, position)
         VALUES ($1, $2, $3)
         ON CONFLICT (exam_id, question_id) DO UPDATE SET position = $3`,
        [examId, questionId, position++]
      );
    }

    // Invalidate cache
    await cache.delete(`exam:${examId}`);
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // Exam Taking Flow (Erro Zero)
  // ═══════════════════════════════════════════════════════════════════════════

  async startExam(examId: string, studentId: string, ip?: string, userAgent?: string): Promise<{
    submission: Submission;
    questions: Question[];
    timeLimit?: number;
  }> {
    // Acquire lock
    const locked = await examLock.acquire(examId, studentId, 600); // 10 min lock
    if (!locked) {
      throw new Error('Exam already in progress from another session');
    }

    // Get exam with questions
    const exam = await this.getExamById(examId, true);
    if (!exam) throw new Error('Exam not found');
    if (exam.status !== 'active') throw new Error('Exam not available');

    // Check time window
    const now = new Date();
    if (exam.available_from && now < exam.available_from) {
      throw new Error('Exam not yet available');
    }
    if (exam.available_until && now > exam.available_until) {
      throw new Error('Exam window has ended');
    }

    // Check retakes
    const existingResult = await query<{ attempt_number: number }>(
      `SELECT MAX(attempt_number) as attempt_number FROM assessment.submissions
       WHERE exam_id = $1 AND student_id = $2 AND edition_year = $3`,
      [examId, studentId, exam.edition_year]
    );

    const previousAttempts = existingResult.rows[0]?.attempt_number || 0;

    if (previousAttempts > 0 && !exam.allow_retakes) {
      throw new Error('No retakes allowed for this exam');
    }

    if (previousAttempts >= exam.max_retakes + 1) {
      throw new Error('Maximum retakes exceeded');
    }

    // Create submission
    const submissionResult = await query<Submission>(
      `INSERT INTO assessment.submissions
       (exam_id, student_id, ip_address, user_agent, attempt_number, edition_year)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [examId, studentId, ip, userAgent, previousAttempts + 1, exam.edition_year]
    );

    const submission = submissionResult.rows[0];

    // Create exam lock record in database
    await query(
      `INSERT INTO assessment.exam_locks (exam_id, student_id, submission_id, locked_at, expires_at, ip_address, user_agent)
       VALUES ($1, $2, $3, NOW(), NOW() + INTERVAL '${exam.time_limit_min || 120} minutes', $4, $5)
       ON CONFLICT (exam_id, student_id)
       DO UPDATE SET submission_id = $3, locked_at = NOW(), expires_at = NOW() + INTERVAL '${exam.time_limit_min || 120} minutes', released = false`,
      [examId, studentId, submission.id, ip, userAgent]
    );

    // Log exam started event
    await eventLogger.logExamStarted(studentId, examId, submission.id, ip);

    // Prepare questions (shuffle if configured)
    let questions = exam.questions || [];

    if (exam.shuffle_questions) {
      questions = [...questions].sort(() => Math.random() - 0.5);
    }

    if (exam.shuffle_options) {
      questions = questions.map(q => {
        if (q.options && Array.isArray(q.options)) {
          return {
            ...q,
            options: [...q.options as unknown[]].sort(() => Math.random() - 0.5)
          };
        }
        return q;
      });
    }

    // Remove correct answers from response
    const sanitizedQuestions = questions.map(({ correct_answer, ...q }) => q) as Question[];

    return {
      submission,
      questions: sanitizedQuestions,
      timeLimit: exam.time_limit_min,
    };
  }

  async saveDraft(submissionId: string, studentId: string, answers: Record<string, unknown>): Promise<void> {
    // Save to Redis for fast access
    await redis.setex(
      `draft:${submissionId}`,
      7200, // 2 hours
      JSON.stringify({ answers, savedAt: new Date().toISOString() })
    );

    // Also update DB periodically
    await query(
      `UPDATE assessment.submissions SET answers = $1 WHERE id = $2 AND student_id = $3`,
      [JSON.stringify(answers), submissionId, studentId]
    );
  }

  async submitExam(
    submissionId: string,
    studentId: string,
    answers: Record<string, unknown>,
    editionYear = 2026
  ): Promise<{ jobId: string }> {
    // Validate submission belongs to student
    const submissionResult = await query<Submission>(
      `SELECT * FROM assessment.submissions
       WHERE id = $1 AND student_id = $2 AND edition_year = $3 AND status = 'in_progress'`,
      [submissionId, studentId, editionYear]
    );

    if (submissionResult.rows.length === 0) {
      throw new Error('Invalid submission or already submitted');
    }

    const submission = submissionResult.rows[0];

    // Enqueue for processing (Erro Zero pattern)
    const job = await submissionQueue.add('process-submission', {
      submissionId,
      studentId,
      examId: submission.exam_id,
      answers,
      submittedAt: new Date().toISOString(),
      editionYear,
    }, {
      attempts: 3,
      backoff: { type: 'exponential', delay: 1000 },
      removeOnComplete: 1000,
      removeOnFail: 5000,
    });

    // Release lock (Redis)
    await examLock.release(submission.exam_id, studentId);

    // Release lock (Database)
    await query(
      `UPDATE assessment.exam_locks SET released = true, released_at = NOW()
       WHERE exam_id = $1 AND student_id = $2`,
      [submission.exam_id, studentId]
    );

    // Clear draft
    await redis.del(`draft:${submissionId}`);

    // Log exam submitted event
    await eventLogger.logExamSubmitted(studentId, submission.exam_id, submissionId);

    return { jobId: job.id! };
  }

  async getSubmissionResult(submissionId: string, studentId: string): Promise<{
    status: string;
    score?: number;
    percentage?: number;
    passed?: boolean;
    details?: unknown;
  }> {
    // Check Redis for job result first
    const jobResult = await redis.get(`result:${submissionId}`);
    if (jobResult) {
      return JSON.parse(jobResult);
    }

    // Check database
    const result = await query<Submission>(
      `SELECT status, score, percentage, passed, correct_count, wrong_count
       FROM assessment.submissions
       WHERE id = $1 AND student_id = $2`,
      [submissionId, studentId]
    );

    if (result.rows.length === 0) {
      throw new Error('Submission not found');
    }

    return {
      status: result.rows[0].status,
      score: result.rows[0].score as number,
      percentage: result.rows[0].percentage as number,
      passed: result.rows[0].passed as boolean,
      details: {
        correct: result.rows[0].correct_count,
        wrong: result.rows[0].wrong_count,
      }
    };
  }

  async getStudentSubmissions(studentId: string, editionYear = 2026): Promise<Submission[]> {
    const result = await query<Submission & { exam_title: string }>(
      `SELECT s.*, e.title as exam_title
       FROM assessment.submissions s
       JOIN assessment.exams e ON e.id = s.exam_id
       WHERE s.student_id = $1 AND s.edition_year = $2
       ORDER BY s.started_at DESC`,
      [studentId, editionYear]
    );

    return result.rows;
  }
}

export const assessmentService = new AssessmentService();

// ═══════════════════════════════════════════════════════════════════════════
// Background Workers (Erro Zero Motor)
// ═══════════════════════════════════════════════════════════════════════════

export function startSubmissionWorker() {
  const worker = new Worker('exam-submissions', async (job) => {
    const { submissionId, studentId, examId, answers, editionYear } = job.data;

    try {
      // Get exam with questions
      const examResult = await query<{ correct_answer: unknown; points: number; id: string; position: number }>(
        `SELECT q.id, q.correct_answer, COALESCE(eq.points, q.points) as points, eq.position
         FROM assessment.exam_questions eq
         JOIN assessment.questions q ON q.id = eq.question_id
         WHERE eq.exam_id = $1
         ORDER BY eq.position`,
        [examId]
      );

      const questions = examResult.rows;
      let totalScore = 0;
      let totalPoints = 0;
      let correctCount = 0;
      let wrongCount = 0;

      // Calculate score and save individual answers
      for (const question of questions) {
        totalPoints += question.points;
        const studentAnswer = answers[question.id];
        const correctAnswer = question.correct_answer;

        // Simple comparison (can be enhanced for different question types)
        const isCorrect = JSON.stringify(studentAnswer) === JSON.stringify(correctAnswer);
        const pointsAwarded = isCorrect ? question.points : 0;

        if (isCorrect) {
          totalScore += question.points;
          correctCount++;
        } else {
          wrongCount++;
        }

        // Save individual answer to submission_answers table
        await query(
          `INSERT INTO assessment.submission_answers
           (submission_id, question_id, answer, is_correct, points_awarded, position)
           VALUES ($1, $2, $3, $4, $5, $6)
           ON CONFLICT (submission_id, question_id)
           DO UPDATE SET answer = $3, is_correct = $4, points_awarded = $5`,
          [submissionId, question.id, JSON.stringify(studentAnswer), isCorrect, pointsAwarded, question.position]
        );
      }

      const percentage = totalPoints > 0 ? (totalScore / totalPoints) * 100 : 0;

      // Get passing score
      const examPassingResult = await query<{ passing_score: number }>(
        `SELECT passing_score FROM assessment.exams WHERE id = $1`,
        [examId]
      );
      const passingScore = examPassingResult.rows[0]?.passing_score || 70;
      const passed = percentage >= passingScore;

      // Update submission
      await query(
        `UPDATE assessment.submissions
         SET status = 'graded', graded_at = NOW(), score = $1, total_points = $2,
             percentage = $3, passed = $4, correct_count = $5, wrong_count = $6,
             answers = $7, time_spent_sec = EXTRACT(EPOCH FROM (NOW() - started_at))
         WHERE id = $8 AND edition_year = $9`,
        [totalScore, totalPoints, percentage, passed, correctCount, wrongCount,
         JSON.stringify(answers), submissionId, editionYear]
      );

      // Store result in Redis for quick access
      await redis.setex(`result:${submissionId}`, 3600, JSON.stringify({
        status: 'graded',
        score: totalScore,
        percentage,
        passed,
        details: { correct: correctCount, wrong: wrongCount }
      }));

      // Log exam graded event
      await eventLogger.logExamGraded(studentId, examId, submissionId, totalScore, passed);

      return { success: true, score: totalScore, percentage };
    } catch (error) {
      console.error('Submission processing error:', error);
      throw error;
    }
  }, { connection, concurrency: 10 });

  worker.on('completed', (job) => {
    console.log(`Submission ${job.data.submissionId} processed successfully`);
  });

  worker.on('failed', (job, error) => {
    console.error(`Submission ${job?.data.submissionId} failed:`, error);
  });

  return worker;
}
