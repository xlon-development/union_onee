-- ═══════════════════════════════════════════════════════════════════════════
-- ONEE 2026 - Schema Pedagogy (Pedagogico)
-- ═══════════════════════════════════════════════════════════════════════════

-- Tipos ENUM
CREATE TYPE pedagogy.content_type AS ENUM (
  'material',
  'video',
  'game',
  'activity',
  'external_link',
  'pdf',
  'interactive'
);

CREATE TYPE pedagogy.progress_status AS ENUM (
  'not_started',
  'in_progress',
  'completed'
);

-- ───────────────────────────────────────────────────────────────────────────
-- Tabela: learning_paths (Trilhas de Aprendizado)
-- ───────────────────────────────────────────────────────────────────────────
CREATE TABLE pedagogy.learning_paths (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title           VARCHAR(255) NOT NULL,
  description     TEXT,
  grade_level     VARCHAR(10) NOT NULL,
  sequence        INTEGER NOT NULL,
  thumbnail_url   TEXT,
  duration_min    INTEGER,
  edition_year    INTEGER NOT NULL DEFAULT 2026,
  active          BOOLEAN DEFAULT TRUE,
  created_by      UUID REFERENCES auth.users(id),
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ───────────────────────────────────────────────────────────────────────────
-- Tabela: modules (Modulos dentro das Trilhas)
-- ───────────────────────────────────────────────────────────────────────────
CREATE TABLE pedagogy.modules (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  path_id         UUID NOT NULL REFERENCES pedagogy.learning_paths(id) ON DELETE CASCADE,
  title           VARCHAR(255) NOT NULL,
  description     TEXT,
  sequence        INTEGER NOT NULL,
  thumbnail_url   TEXT,
  active          BOOLEAN DEFAULT TRUE,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ───────────────────────────────────────────────────────────────────────────
-- Tabela: contents (Conteudos)
-- ───────────────────────────────────────────────────────────────────────────
CREATE TABLE pedagogy.contents (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  module_id       UUID REFERENCES pedagogy.modules(id) ON DELETE CASCADE,
  path_id         UUID REFERENCES pedagogy.learning_paths(id) ON DELETE CASCADE,
  title           VARCHAR(255) NOT NULL,
  description     TEXT,
  type            pedagogy.content_type NOT NULL,
  content_data    JSONB,
  media_url       TEXT,
  external_url    TEXT,
  duration_min    INTEGER,
  sequence        INTEGER NOT NULL,
  mandatory       BOOLEAN DEFAULT TRUE,
  points          INTEGER DEFAULT 0,
  active          BOOLEAN DEFAULT TRUE,
  created_by      UUID REFERENCES auth.users(id),
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ───────────────────────────────────────────────────────────────────────────
-- Tabela: helpers (Materiais de Apoio / Helpers)
-- ───────────────────────────────────────────────────────────────────────────
CREATE TABLE pedagogy.helpers (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title           VARCHAR(255) NOT NULL,
  description     TEXT,
  content_html    TEXT,
  media_url       TEXT,
  category        VARCHAR(100),
  tags            TEXT[],
  grade_level     VARCHAR(10),
  active          BOOLEAN DEFAULT TRUE,
  created_by      UUID REFERENCES auth.users(id),
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ───────────────────────────────────────────────────────────────────────────
-- Tabela: student_progress (Progresso do Aluno)
-- ───────────────────────────────────────────────────────────────────────────
CREATE TABLE pedagogy.student_progress (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id      UUID NOT NULL,
  content_id      UUID NOT NULL REFERENCES pedagogy.contents(id) ON DELETE CASCADE,
  path_id         UUID NOT NULL REFERENCES pedagogy.learning_paths(id) ON DELETE CASCADE,
  module_id       UUID REFERENCES pedagogy.modules(id) ON DELETE CASCADE,
  status          pedagogy.progress_status DEFAULT 'not_started',
  score           DECIMAL(5,2),
  time_spent_sec  INTEGER DEFAULT 0,
  started_at      TIMESTAMPTZ,
  completed_at    TIMESTAMPTZ,
  last_accessed   TIMESTAMPTZ DEFAULT NOW(),
  metadata        JSONB DEFAULT '{}',
  edition_year    INTEGER NOT NULL DEFAULT 2026,
  UNIQUE(student_id, content_id, edition_year)
);

-- ───────────────────────────────────────────────────────────────────────────
-- Tabela: path_progress (Progresso por Trilha - Agregado)
-- ───────────────────────────────────────────────────────────────────────────
CREATE TABLE pedagogy.path_progress (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id          UUID NOT NULL,
  path_id             UUID NOT NULL REFERENCES pedagogy.learning_paths(id) ON DELETE CASCADE,
  total_contents      INTEGER DEFAULT 0,
  completed_contents  INTEGER DEFAULT 0,
  percentage          DECIMAL(5,2) DEFAULT 0,
  total_score         DECIMAL(8,2) DEFAULT 0,
  total_time_sec      INTEGER DEFAULT 0,
  started_at          TIMESTAMPTZ,
  completed_at        TIMESTAMPTZ,
  edition_year        INTEGER NOT NULL DEFAULT 2026,
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(student_id, path_id, edition_year)
);

-- ───────────────────────────────────────────────────────────────────────────
-- Tabela: gamification_badges (Badges/Conquistas)
-- ───────────────────────────────────────────────────────────────────────────
CREATE TABLE pedagogy.badges (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name            VARCHAR(100) NOT NULL,
  description     TEXT,
  icon_url        TEXT,
  category        VARCHAR(50),
  points          INTEGER DEFAULT 0,
  criteria        JSONB,
  active          BOOLEAN DEFAULT TRUE,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ───────────────────────────────────────────────────────────────────────────
-- Tabela: student_badges (Badges conquistadas)
-- ───────────────────────────────────────────────────────────────────────────
CREATE TABLE pedagogy.student_badges (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id  UUID NOT NULL,
  badge_id    UUID NOT NULL REFERENCES pedagogy.badges(id) ON DELETE CASCADE,
  earned_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  metadata    JSONB DEFAULT '{}',
  edition_year INTEGER NOT NULL DEFAULT 2026,
  UNIQUE(student_id, badge_id, edition_year)
);

-- ───────────────────────────────────────────────────────────────────────────
-- Indices
-- ───────────────────────────────────────────────────────────────────────────
CREATE INDEX idx_learning_paths_grade ON pedagogy.learning_paths(grade_level);
CREATE INDEX idx_learning_paths_edition ON pedagogy.learning_paths(edition_year);
CREATE INDEX idx_learning_paths_active ON pedagogy.learning_paths(active);

CREATE INDEX idx_modules_path ON pedagogy.modules(path_id);
CREATE INDEX idx_modules_sequence ON pedagogy.modules(path_id, sequence);

CREATE INDEX idx_contents_module ON pedagogy.contents(module_id);
CREATE INDEX idx_contents_path ON pedagogy.contents(path_id);
CREATE INDEX idx_contents_type ON pedagogy.contents(type);
CREATE INDEX idx_contents_sequence ON pedagogy.contents(path_id, sequence);

CREATE INDEX idx_helpers_category ON pedagogy.helpers(category);
CREATE INDEX idx_helpers_tags ON pedagogy.helpers USING GIN(tags);

CREATE INDEX idx_student_progress_student ON pedagogy.student_progress(student_id);
CREATE INDEX idx_student_progress_content ON pedagogy.student_progress(content_id);
CREATE INDEX idx_student_progress_path ON pedagogy.student_progress(path_id);
CREATE INDEX idx_student_progress_status ON pedagogy.student_progress(status);

CREATE INDEX idx_path_progress_student ON pedagogy.path_progress(student_id);
CREATE INDEX idx_path_progress_path ON pedagogy.path_progress(path_id);

CREATE INDEX idx_student_badges_student ON pedagogy.student_badges(student_id);
CREATE INDEX idx_student_badges_badge ON pedagogy.student_badges(badge_id);

-- ───────────────────────────────────────────────────────────────────────────
-- Triggers
-- ───────────────────────────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION pedagogy.update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_learning_paths_updated_at
  BEFORE UPDATE ON pedagogy.learning_paths
  FOR EACH ROW EXECUTE FUNCTION pedagogy.update_updated_at();

CREATE TRIGGER trigger_modules_updated_at
  BEFORE UPDATE ON pedagogy.modules
  FOR EACH ROW EXECUTE FUNCTION pedagogy.update_updated_at();

CREATE TRIGGER trigger_contents_updated_at
  BEFORE UPDATE ON pedagogy.contents
  FOR EACH ROW EXECUTE FUNCTION pedagogy.update_updated_at();

CREATE TRIGGER trigger_helpers_updated_at
  BEFORE UPDATE ON pedagogy.helpers
  FOR EACH ROW EXECUTE FUNCTION pedagogy.update_updated_at();

CREATE TRIGGER trigger_path_progress_updated_at
  BEFORE UPDATE ON pedagogy.path_progress
  FOR EACH ROW EXECUTE FUNCTION pedagogy.update_updated_at();

-- ───────────────────────────────────────────────────────────────────────────
-- Funcao: Atualizar progresso agregado da trilha
-- ───────────────────────────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION pedagogy.update_path_progress()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO pedagogy.path_progress (
    student_id, path_id, edition_year,
    total_contents, completed_contents, percentage, total_score, total_time_sec,
    started_at
  )
  SELECT
    NEW.student_id,
    NEW.path_id,
    NEW.edition_year,
    COUNT(*),
    COUNT(*) FILTER (WHERE status = 'completed'),
    ROUND(100.0 * COUNT(*) FILTER (WHERE status = 'completed') / NULLIF(COUNT(*), 0), 2),
    COALESCE(SUM(score), 0),
    COALESCE(SUM(time_spent_sec), 0),
    MIN(started_at)
  FROM pedagogy.student_progress
  WHERE student_id = NEW.student_id AND path_id = NEW.path_id AND edition_year = NEW.edition_year
  ON CONFLICT (student_id, path_id, edition_year)
  DO UPDATE SET
    total_contents = EXCLUDED.total_contents,
    completed_contents = EXCLUDED.completed_contents,
    percentage = EXCLUDED.percentage,
    total_score = EXCLUDED.total_score,
    total_time_sec = EXCLUDED.total_time_sec,
    updated_at = NOW(),
    completed_at = CASE
      WHEN EXCLUDED.completed_contents = EXCLUDED.total_contents
      THEN COALESCE(pedagogy.path_progress.completed_at, NOW())
      ELSE NULL
    END;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_path_progress
  AFTER INSERT OR UPDATE ON pedagogy.student_progress
  FOR EACH ROW EXECUTE FUNCTION pedagogy.update_path_progress();
