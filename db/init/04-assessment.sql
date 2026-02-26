-- ═══════════════════════════════════════════════════════════════════════════
-- ONEE 2026 - Schema Assessment (Avaliacoes e Provas)
-- ═══════════════════════════════════════════════════════════════════════════

-- Tipos ENUM
CREATE TYPE assessment.question_type AS ENUM (
  'multiple_choice',
  'fill_blank',
  'true_false',
  'matching',
  'essay'
);

CREATE TYPE assessment.difficulty_level AS ENUM ('easy', 'medium', 'hard');

CREATE TYPE assessment.exam_type AS ENUM (
  'quiz',
  'simulado',
  'prova_oficial',
  'desafio'
);

CREATE TYPE assessment.exam_status AS ENUM (
  'draft',
  'published',
  'active',
  'closed',
  'archived'
);

CREATE TYPE assessment.submission_status AS ENUM (
  'in_progress',
  'submitted',
  'graded',
  'invalidated'
);

-- ───────────────────────────────────────────────────────────────────────────
-- Tabela: question_banks (Bancos de Questoes)
-- ───────────────────────────────────────────────────────────────────────────
CREATE TABLE assessment.question_banks (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title       VARCHAR(255) NOT NULL,
  description TEXT,
  category    VARCHAR(100),
  tags        TEXT[],
  grade_level VARCHAR(10),
  created_by  UUID REFERENCES auth.users(id),
  active      BOOLEAN DEFAULT TRUE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ───────────────────────────────────────────────────────────────────────────
-- Tabela: questions (Questoes)
-- ───────────────────────────────────────────────────────────────────────────
CREATE TABLE assessment.questions (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  bank_id         UUID NOT NULL REFERENCES assessment.question_banks(id) ON DELETE CASCADE,
  type            assessment.question_type NOT NULL,
  content         JSONB NOT NULL,
  correct_answer  JSONB NOT NULL,
  options         JSONB,
  points          INTEGER NOT NULL DEFAULT 10,
  difficulty      assessment.difficulty_level DEFAULT 'medium',
  time_limit_sec  INTEGER DEFAULT 120,
  explanation     TEXT,
  media_url       TEXT,
  tags            TEXT[],
  active          BOOLEAN DEFAULT TRUE,
  created_by      UUID REFERENCES auth.users(id),
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ───────────────────────────────────────────────────────────────────────────
-- Tabela: exams (Provas)
-- ───────────────────────────────────────────────────────────────────────────
CREATE TABLE assessment.exams (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title               VARCHAR(255) NOT NULL,
  description         TEXT,
  instructions        TEXT,
  grade_level         VARCHAR(10) NOT NULL,
  edition_year        INTEGER NOT NULL DEFAULT 2026,
  exam_type           assessment.exam_type NOT NULL,
  shuffle_questions   BOOLEAN DEFAULT TRUE,
  shuffle_options     BOOLEAN DEFAULT TRUE,
  time_limit_min      INTEGER,
  passing_score       DECIMAL(5,2) DEFAULT 70.00,
  allow_retakes       BOOLEAN DEFAULT FALSE,
  max_retakes         INTEGER DEFAULT 0,
  available_from      TIMESTAMPTZ,
  available_until     TIMESTAMPTZ,
  show_results        BOOLEAN DEFAULT TRUE,
  show_correct        BOOLEAN DEFAULT TRUE,
  require_webcam      BOOLEAN DEFAULT FALSE,
  status              assessment.exam_status DEFAULT 'draft',
  config              JSONB DEFAULT '{}',
  total_points        INTEGER DEFAULT 0,
  question_count      INTEGER DEFAULT 0,
  created_by          UUID REFERENCES auth.users(id),
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ───────────────────────────────────────────────────────────────────────────
-- Tabela: exam_questions (Relacao Prova-Questoes)
-- ───────────────────────────────────────────────────────────────────────────
CREATE TABLE assessment.exam_questions (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  exam_id     UUID NOT NULL REFERENCES assessment.exams(id) ON DELETE CASCADE,
  question_id UUID NOT NULL REFERENCES assessment.questions(id) ON DELETE CASCADE,
  position    INTEGER NOT NULL,
  points      INTEGER,
  UNIQUE(exam_id, question_id),
  UNIQUE(exam_id, position)
);

-- ───────────────────────────────────────────────────────────────────────────
-- Tabela: submissions (Respostas - PARTICIONADA por ano)
-- ───────────────────────────────────────────────────────────────────────────
CREATE TABLE assessment.submissions (
  id              UUID NOT NULL DEFAULT gen_random_uuid(),
  exam_id         UUID NOT NULL,
  student_id      UUID NOT NULL,
  started_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  submitted_at    TIMESTAMPTZ,
  time_spent_sec  INTEGER,
  score           DECIMAL(8,2),
  total_points    DECIMAL(8,2),
  percentage      DECIMAL(5,2),
  correct_count   INTEGER DEFAULT 0,
  wrong_count     INTEGER DEFAULT 0,
  passed          BOOLEAN,
  answers         JSONB NOT NULL DEFAULT '{}',
  ip_address      INET,
  user_agent      TEXT,
  attempt_number  INTEGER DEFAULT 1,
  status          assessment.submission_status DEFAULT 'in_progress',
  graded_by       UUID,
  graded_at       TIMESTAMPTZ,
  edition_year    INTEGER NOT NULL DEFAULT 2026,
  PRIMARY KEY (id, edition_year)
) PARTITION BY RANGE (edition_year);

-- Particao para 2026
CREATE TABLE assessment.submissions_2026
  PARTITION OF assessment.submissions
  FOR VALUES FROM (2026) TO (2027);

-- Particao para 2027 (preparada)
CREATE TABLE assessment.submissions_2027
  PARTITION OF assessment.submissions
  FOR VALUES FROM (2027) TO (2028);

-- ───────────────────────────────────────────────────────────────────────────
-- Tabela: submission_answers (Respostas detalhadas)
-- ───────────────────────────────────────────────────────────────────────────
CREATE TABLE assessment.submission_answers (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  submission_id   UUID NOT NULL,
  question_id     UUID NOT NULL REFERENCES assessment.questions(id),
  answer          JSONB NOT NULL,
  is_correct      BOOLEAN,
  points_earned   DECIMAL(5,2) DEFAULT 0,
  answered_at     TIMESTAMPTZ DEFAULT NOW(),
  time_spent_sec  INTEGER,
  edition_year    INTEGER NOT NULL DEFAULT 2026
);

-- ───────────────────────────────────────────────────────────────────────────
-- Tabela: exam_locks (Controle de acesso simultaneo)
-- ───────────────────────────────────────────────────────────────────────────
CREATE TABLE assessment.exam_locks (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  exam_id     UUID NOT NULL,
  student_id  UUID NOT NULL,
  locked_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expires_at  TIMESTAMPTZ NOT NULL,
  released    BOOLEAN DEFAULT FALSE,
  UNIQUE(exam_id, student_id)
);

-- ───────────────────────────────────────────────────────────────────────────
-- Indices
-- ───────────────────────────────────────────────────────────────────────────
CREATE INDEX idx_question_banks_category ON assessment.question_banks(category);
CREATE INDEX idx_question_banks_grade ON assessment.question_banks(grade_level);

CREATE INDEX idx_questions_bank ON assessment.questions(bank_id);
CREATE INDEX idx_questions_type ON assessment.questions(type);
CREATE INDEX idx_questions_difficulty ON assessment.questions(difficulty);
CREATE INDEX idx_questions_active ON assessment.questions(active);
CREATE INDEX idx_questions_tags ON assessment.questions USING GIN(tags);

CREATE INDEX idx_exams_status ON assessment.exams(status);
CREATE INDEX idx_exams_type ON assessment.exams(exam_type);
CREATE INDEX idx_exams_grade ON assessment.exams(grade_level);
CREATE INDEX idx_exams_edition ON assessment.exams(edition_year);
CREATE INDEX idx_exams_available ON assessment.exams(available_from, available_until);

CREATE INDEX idx_exam_questions_exam ON assessment.exam_questions(exam_id);
CREATE INDEX idx_exam_questions_question ON assessment.exam_questions(question_id);

CREATE INDEX idx_submissions_exam ON assessment.submissions(exam_id);
CREATE INDEX idx_submissions_student ON assessment.submissions(student_id);
CREATE INDEX idx_submissions_status ON assessment.submissions(status);
CREATE INDEX idx_submissions_started ON assessment.submissions(started_at);

CREATE INDEX idx_submission_answers_submission ON assessment.submission_answers(submission_id);
CREATE INDEX idx_submission_answers_question ON assessment.submission_answers(question_id);

CREATE INDEX idx_exam_locks_expires ON assessment.exam_locks(expires_at);

-- ───────────────────────────────────────────────────────────────────────────
-- Triggers
-- ───────────────────────────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION assessment.update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_question_banks_updated_at
  BEFORE UPDATE ON assessment.question_banks
  FOR EACH ROW EXECUTE FUNCTION assessment.update_updated_at();

CREATE TRIGGER trigger_questions_updated_at
  BEFORE UPDATE ON assessment.questions
  FOR EACH ROW EXECUTE FUNCTION assessment.update_updated_at();

CREATE TRIGGER trigger_exams_updated_at
  BEFORE UPDATE ON assessment.exams
  FOR EACH ROW EXECUTE FUNCTION assessment.update_updated_at();

-- ───────────────────────────────────────────────────────────────────────────
-- Funcao: Atualizar contadores da prova
-- ───────────────────────────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION assessment.update_exam_stats()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE assessment.exams
  SET
    question_count = (
      SELECT COUNT(*) FROM assessment.exam_questions WHERE exam_id = COALESCE(NEW.exam_id, OLD.exam_id)
    ),
    total_points = (
      SELECT COALESCE(SUM(COALESCE(eq.points, q.points)), 0)
      FROM assessment.exam_questions eq
      JOIN assessment.questions q ON q.id = eq.question_id
      WHERE eq.exam_id = COALESCE(NEW.exam_id, OLD.exam_id)
    )
  WHERE id = COALESCE(NEW.exam_id, OLD.exam_id);

  RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_exam_questions_stats
  AFTER INSERT OR UPDATE OR DELETE ON assessment.exam_questions
  FOR EACH ROW EXECUTE FUNCTION assessment.update_exam_stats();
