import { query } from '../../config/database.js';
import { cache } from '../../config/redis.js';
import { eventLogger } from '../../services/eventLogger.js';
import type { LearningPath, Content, StudentProgress } from '../../types/index.js';

export class PedagogyService {
  // ═══════════════════════════════════════════════════════════════════════════
  // Learning Paths
  // ═══════════════════════════════════════════════════════════════════════════

  async getLearningPaths(filters: {
    grade_level?: string;
    edition_year?: number;
    active?: boolean;
  }): Promise<LearningPath[]> {
    const cacheKey = `paths:${filters.grade_level || 'all'}:${filters.edition_year || 2026}`;
    const cached = await cache.get<LearningPath[]>(cacheKey);
    if (cached) return cached;

    const conditions: string[] = [];
    const values: unknown[] = [];
    let paramIndex = 1;

    if (filters.grade_level) {
      conditions.push(`grade_level = $${paramIndex++}`);
      values.push(filters.grade_level);
    }

    if (filters.edition_year) {
      conditions.push(`edition_year = $${paramIndex++}`);
      values.push(filters.edition_year);
    }

    if (filters.active !== undefined) {
      conditions.push(`active = $${paramIndex++}`);
      values.push(filters.active);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const result = await query<LearningPath>(
      `SELECT * FROM pedagogy.learning_paths ${whereClause} ORDER BY sequence ASC`,
      values
    );

    await cache.set(cacheKey, result.rows, 600);
    return result.rows;
  }

  async getLearningPathById(pathId: string): Promise<LearningPath & {
    modules: Array<{ id: string; title: string; sequence: number; contents: Content[] }>;
  } | null> {
    const pathResult = await query<LearningPath>(
      `SELECT * FROM pedagogy.learning_paths WHERE id = $1`,
      [pathId]
    );

    if (pathResult.rows.length === 0) return null;

    const path = pathResult.rows[0];

    // Get modules with contents
    const modulesResult = await query<{
      id: string;
      title: string;
      description: string;
      sequence: number;
    }>(
      `SELECT * FROM pedagogy.modules WHERE path_id = $1 ORDER BY sequence`,
      [pathId]
    );

    const modules = await Promise.all(
      modulesResult.rows.map(async (module) => {
        const contentsResult = await query<Content>(
          `SELECT * FROM pedagogy.contents WHERE module_id = $1 ORDER BY sequence`,
          [module.id]
        );
        return { ...module, contents: contentsResult.rows };
      })
    );

    // Also get contents directly on path (not in modules)
    const directContentsResult = await query<Content>(
      `SELECT * FROM pedagogy.contents WHERE path_id = $1 AND module_id IS NULL ORDER BY sequence`,
      [pathId]
    );

    if (directContentsResult.rows.length > 0) {
      modules.unshift({
        id: 'direct',
        title: 'Conteudos',
        sequence: 0,
        contents: directContentsResult.rows,
      });
    }

    return { ...path, modules };
  }

  async createLearningPath(data: Partial<LearningPath>): Promise<LearningPath> {
    const result = await query<LearningPath>(
      `INSERT INTO pedagogy.learning_paths
       (title, description, grade_level, sequence, thumbnail_url, duration_min, edition_year, created_by)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING *`,
      [
        data.title, data.description, data.grade_level, data.sequence,
        data.thumbnail_url, data.duration_min, data.edition_year || 2026, data.created_by
      ]
    );

    await cache.deletePattern(`paths:*`);
    return result.rows[0];
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // Contents
  // ═══════════════════════════════════════════════════════════════════════════

  async getContentById(contentId: string): Promise<Content | null> {
    const result = await query<Content>(
      `SELECT * FROM pedagogy.contents WHERE id = $1`,
      [contentId]
    );
    return result.rows[0] || null;
  }

  async createContent(data: Partial<Content>): Promise<Content> {
    const result = await query<Content>(
      `INSERT INTO pedagogy.contents
       (module_id, path_id, title, description, type, content_data, media_url, external_url,
        duration_min, sequence, mandatory, points, created_by)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
       RETURNING *`,
      [
        data.module_id, data.path_id, data.title, data.description, data.type,
        data.content_data ? JSON.stringify(data.content_data) : null, data.media_url,
        data.external_url, data.duration_min, data.sequence, data.mandatory ?? true,
        data.points || 0, data.created_by
      ]
    );

    return result.rows[0];
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // Student Progress
  // ═══════════════════════════════════════════════════════════════════════════

  async getStudentProgress(studentId: string, pathId?: string, editionYear = 2026): Promise<{
    paths: Array<{
      path_id: string;
      path_title: string;
      total_contents: number;
      completed_contents: number;
      percentage: number;
      total_score: number;
      total_time_sec: number;
    }>;
    details?: StudentProgress[];
  }> {
    // Get path-level progress
    const pathProgressResult = await query<{
      path_id: string;
      path_title: string;
      total_contents: number;
      completed_contents: number;
      percentage: number;
      total_score: number;
      total_time_sec: number;
    }>(
      `SELECT pp.path_id, lp.title as path_title, pp.total_contents, pp.completed_contents,
              pp.percentage, pp.total_score, pp.total_time_sec
       FROM pedagogy.path_progress pp
       JOIN pedagogy.learning_paths lp ON lp.id = pp.path_id
       WHERE pp.student_id = $1 AND pp.edition_year = $2
       ${pathId ? 'AND pp.path_id = $3' : ''}
       ORDER BY lp.sequence`,
      pathId ? [studentId, editionYear, pathId] : [studentId, editionYear]
    );

    // Get detailed progress if path is specified
    let details: StudentProgress[] | undefined;

    if (pathId) {
      const detailsResult = await query<StudentProgress & { content_title: string }>(
        `SELECT sp.*, c.title as content_title
         FROM pedagogy.student_progress sp
         JOIN pedagogy.contents c ON c.id = sp.content_id
         WHERE sp.student_id = $1 AND sp.path_id = $2 AND sp.edition_year = $3
         ORDER BY c.sequence`,
        [studentId, pathId, editionYear]
      );
      details = detailsResult.rows;
    }

    return {
      paths: pathProgressResult.rows,
      details,
    };
  }

  async updateProgress(data: {
    student_id: string;
    content_id: string;
    path_id: string;
    module_id?: string;
    status: 'not_started' | 'in_progress' | 'completed';
    score?: number;
    time_spent_sec?: number;
    edition_year?: number;
  }): Promise<StudentProgress> {
    const now = new Date();
    const editionYear = data.edition_year || 2026;

    const result = await query<StudentProgress>(
      `INSERT INTO pedagogy.student_progress
       (student_id, content_id, path_id, module_id, status, score, time_spent_sec,
        started_at, completed_at, last_accessed, edition_year)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
       ON CONFLICT (student_id, content_id, edition_year)
       DO UPDATE SET
         status = EXCLUDED.status,
         score = COALESCE(EXCLUDED.score, pedagogy.student_progress.score),
         time_spent_sec = pedagogy.student_progress.time_spent_sec + COALESCE(EXCLUDED.time_spent_sec, 0),
         completed_at = CASE WHEN EXCLUDED.status = 'completed' THEN NOW() ELSE pedagogy.student_progress.completed_at END,
         last_accessed = NOW()
       RETURNING *`,
      [
        data.student_id, data.content_id, data.path_id, data.module_id,
        data.status, data.score, data.time_spent_sec || 0,
        data.status !== 'not_started' ? now : null,
        data.status === 'completed' ? now : null,
        now, editionYear
      ]
    );

    return result.rows[0];
  }

  async startContent(studentId: string, contentId: string): Promise<StudentProgress> {
    const content = await this.getContentById(contentId);
    if (!content) throw new Error('Content not found');

    // Log content viewed event
    await eventLogger.logContentViewed(studentId, contentId, content.module_id);

    return this.updateProgress({
      student_id: studentId,
      content_id: contentId,
      path_id: content.path_id!,
      module_id: content.module_id,
      status: 'in_progress',
    });
  }

  async completeContent(
    studentId: string,
    contentId: string,
    score?: number,
    timeSpentSec?: number
  ): Promise<StudentProgress> {
    const content = await this.getContentById(contentId);
    if (!content) throw new Error('Content not found');

    // Log content completed event
    await eventLogger.logContentCompleted(studentId, contentId, content.module_id);

    return this.updateProgress({
      student_id: studentId,
      content_id: contentId,
      path_id: content.path_id!,
      module_id: content.module_id,
      status: 'completed',
      score,
      time_spent_sec: timeSpentSec,
    });
  }

  async saveVideoProgress(
    studentId: string,
    contentId: string,
    position: number,
    duration: number
  ): Promise<StudentProgress> {
    const content = await this.getContentById(contentId);
    if (!content) throw new Error('Content not found');

    const now = new Date();
    const editionYear = 2026;
    const isCompleted = position >= duration * 0.9; // 90% watched = completed

    const result = await query<StudentProgress>(
      `INSERT INTO pedagogy.student_progress
       (student_id, content_id, path_id, module_id, status, metadata, started_at, completed_at, last_accessed, edition_year)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
       ON CONFLICT (student_id, content_id, edition_year)
       DO UPDATE SET
         status = CASE WHEN EXCLUDED.status = 'completed' THEN 'completed' ELSE pedagogy.student_progress.status END,
         metadata = EXCLUDED.metadata,
         completed_at = CASE WHEN EXCLUDED.status = 'completed' AND pedagogy.student_progress.completed_at IS NULL THEN NOW() ELSE pedagogy.student_progress.completed_at END,
         last_accessed = NOW()
       RETURNING *`,
      [
        studentId,
        contentId,
        content.path_id,
        content.module_id,
        isCompleted ? 'completed' : 'in_progress',
        JSON.stringify({ video_position: position, video_duration: duration }),
        now,
        isCompleted ? now : null,
        now,
        editionYear,
      ]
    );

    return result.rows[0];
  }

  async getVideoProgress(
    studentId: string,
    contentId: string
  ): Promise<{ position: number; duration: number } | null> {
    const result = await query<StudentProgress>(
      `SELECT * FROM pedagogy.student_progress
       WHERE student_id = $1 AND content_id = $2 AND edition_year = 2026`,
      [studentId, contentId]
    );

    if (result.rows.length === 0) return null;

    const metadata = result.rows[0].metadata as { video_position?: number; video_duration?: number } | null;
    if (!metadata) return null;

    return {
      position: metadata.video_position || 0,
      duration: metadata.video_duration || 0,
    };
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // Helpers
  // ═══════════════════════════════════════════════════════════════════════════

  async getHelpers(filters: {
    category?: string;
    grade_level?: string;
    search?: string;
    page?: number;
    limit?: number;
  }): Promise<{ helpers: unknown[]; total: number }> {
    const conditions: string[] = ['active = true'];
    const values: unknown[] = [];
    let paramIndex = 1;

    if (filters.category) {
      conditions.push(`category = $${paramIndex++}`);
      values.push(filters.category);
    }

    if (filters.grade_level) {
      conditions.push(`(grade_level = $${paramIndex++} OR grade_level IS NULL)`);
      values.push(filters.grade_level);
    }

    if (filters.search) {
      conditions.push(`(title ILIKE $${paramIndex} OR description ILIKE $${paramIndex++})`);
      values.push(`%${filters.search}%`);
    }

    const whereClause = `WHERE ${conditions.join(' AND ')}`;

    const countResult = await query<{ count: string }>(
      `SELECT COUNT(*) FROM pedagogy.helpers ${whereClause}`,
      values
    );

    const page = filters.page || 1;
    const limit = filters.limit || 20;
    const offset = (page - 1) * limit;

    values.push(limit, offset);

    const result = await query(
      `SELECT * FROM pedagogy.helpers ${whereClause}
       ORDER BY title
       LIMIT $${paramIndex++} OFFSET $${paramIndex}`,
      values
    );

    return {
      helpers: result.rows,
      total: parseInt(countResult.rows[0].count, 10),
    };
  }
}

export const pedagogyService = new PedagogyService();
