export type UserRole =
  | 'student'
  | 'teacher'
  | 'coordinator'
  | 'articulator'
  | 'distributor_admin'
  | 'admin'
  | 'super_admin';

export type UserStatus = 'pending' | 'active' | 'suspended' | 'inactive';

export type GradeLevel = '8EF' | '9EF' | '1EM' | '2EM';

export type SchoolType = 'public' | 'private' | 'federal';

export type EnrollmentStatus = 'enrolled' | 'active' | 'completed' | 'dropped';

export type QuestionType = 'multiple_choice' | 'fill_blank' | 'true_false' | 'matching' | 'essay';

export type ExamType = 'quiz' | 'simulado' | 'prova_oficial' | 'desafio';

export type ExamStatus = 'draft' | 'published' | 'active' | 'closed' | 'archived';

export type SubmissionStatus = 'in_progress' | 'submitted' | 'graded' | 'invalidated';

export type ContentType = 'material' | 'video' | 'game' | 'activity' | 'external_link' | 'pdf' | 'interactive';

export type ProgressStatus = 'not_started' | 'in_progress' | 'completed';

export interface User {
  id: string;
  email: string;
  full_name: string;
  cpf?: string;
  phone?: string;
  role: UserRole;
  status: UserStatus;
  email_verified: boolean;
  avatar_url?: string;
  last_login_at?: Date;
  created_at: Date;
  updated_at: Date;
}

export interface Session {
  userId: string;
  role: UserRole;
  fullName: string;
  email: string;
  schoolId?: string;
  distributorId?: string;
  permissions: string[];
  loginAt: string;
}

export interface JWTPayload {
  sub: string;
  role: UserRole;
  sessionId: string;
  iat?: number;
  exp?: number;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface Distributor {
  id: string;
  name: string;
  cnpj: string;
  state_code: string;
  region?: string;
  logo_url?: string;
  contact_email?: string;
  contact_phone?: string;
  active: boolean;
  created_at: Date;
}

export interface School {
  id: string;
  inep_code?: string;
  name: string;
  city: string;
  state_code: string;
  municipality_id?: number;
  distributor_id?: string;
  address?: string;
  neighborhood?: string;
  zip_code?: string;
  phone?: string;
  email?: string;
  type: SchoolType;
  active: boolean;
  created_at: Date;
}

export interface Student {
  id: string;
  user_id: string;
  school_id: string;
  teacher_id?: string;
  grade_level: GradeLevel;
  class_name?: string;
  edition_year: number;
  enrollment_date: Date;
  status: EnrollmentStatus;
  completed_at?: Date;
  medal?: string;
  final_score?: number;
}

export interface Teacher {
  id: string;
  user_id: string;
  school_id: string;
  subject?: string;
  registration_id?: string;
  active: boolean;
  edition_year: number;
}

export interface Exam {
  id: string;
  title: string;
  description?: string;
  instructions?: string;
  grade_level: string;
  edition_year: number;
  exam_type: ExamType;
  shuffle_questions: boolean;
  shuffle_options: boolean;
  time_limit_min?: number;
  passing_score: number;
  allow_retakes: boolean;
  max_retakes: number;
  available_from?: Date;
  available_until?: Date;
  show_results: boolean;
  show_correct: boolean;
  status: ExamStatus;
  total_points: number;
  question_count: number;
  created_by?: string;
  created_at: Date;
}

export interface Question {
  id: string;
  bank_id: string;
  type: QuestionType;
  content: Record<string, unknown>;
  correct_answer: Record<string, unknown>;
  options?: Record<string, unknown>;
  points: number;
  difficulty: 'easy' | 'medium' | 'hard';
  time_limit_sec?: number;
  explanation?: string;
  media_url?: string;
  tags?: string[];
  active: boolean;
}

export interface Submission {
  id: string;
  exam_id: string;
  student_id: string;
  started_at: Date;
  submitted_at?: Date;
  time_spent_sec?: number;
  score?: number;
  total_points?: number;
  percentage?: number;
  correct_count: number;
  wrong_count: number;
  passed?: boolean;
  answers: Record<string, unknown>;
  status: SubmissionStatus;
  edition_year: number;
}

export interface LearningPath {
  id: string;
  title: string;
  description?: string;
  grade_level: string;
  sequence: number;
  thumbnail_url?: string;
  duration_min?: number;
  edition_year: number;
  active: boolean;
}

export interface Content {
  id: string;
  module_id?: string;
  path_id?: string;
  title: string;
  description?: string;
  type: ContentType;
  content_data?: Record<string, unknown>;
  media_url?: string;
  external_url?: string;
  duration_min?: number;
  sequence: number;
  mandatory: boolean;
  points: number;
  active: boolean;
}

export interface StudentProgress {
  id: string;
  student_id: string;
  content_id: string;
  path_id: string;
  module_id?: string;
  status: ProgressStatus;
  score?: number;
  time_spent_sec: number;
  started_at?: Date;
  completed_at?: Date;
  last_accessed: Date;
}
