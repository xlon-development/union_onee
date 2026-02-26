-- ═══════════════════════════════════════════════════════════════════════════
-- ONEE 2026 - Schema Enrollment (Inscricoes)
-- ═══════════════════════════════════════════════════════════════════════════

-- Tipos ENUM
CREATE TYPE enrollment.school_type AS ENUM ('public', 'private', 'federal');
CREATE TYPE enrollment.grade_level AS ENUM ('8EF', '9EF', '1EM', '2EM');
CREATE TYPE enrollment.enrollment_status AS ENUM ('enrolled', 'active', 'completed', 'dropped');
CREATE TYPE enrollment.request_status AS ENUM ('pending', 'approved', 'rejected');

-- ───────────────────────────────────────────────────────────────────────────
-- Tabela: distributors (Distribuidoras de Energia)
-- ───────────────────────────────────────────────────────────────────────────
CREATE TABLE enrollment.distributors (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name         VARCHAR(255) NOT NULL,
  cnpj         VARCHAR(18) UNIQUE NOT NULL,
  state_code   CHAR(2) NOT NULL,
  region       VARCHAR(50),
  logo_url     TEXT,
  contact_email VARCHAR(255),
  contact_phone VARCHAR(20),
  active       BOOLEAN DEFAULT TRUE,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ───────────────────────────────────────────────────────────────────────────
-- Tabela: municipalities (Municipios)
-- ───────────────────────────────────────────────────────────────────────────
CREATE TABLE enrollment.municipalities (
  id          SERIAL PRIMARY KEY,
  ibge_code   VARCHAR(10) UNIQUE NOT NULL,
  name        VARCHAR(255) NOT NULL,
  state_code  CHAR(2) NOT NULL,
  region      VARCHAR(50)
);

-- ───────────────────────────────────────────────────────────────────────────
-- Tabela: schools (Escolas)
-- ───────────────────────────────────────────────────────────────────────────
CREATE TABLE enrollment.schools (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  inep_code       VARCHAR(20) UNIQUE,
  name            VARCHAR(255) NOT NULL,
  city            VARCHAR(100) NOT NULL,
  state_code      CHAR(2) NOT NULL,
  municipality_id INTEGER REFERENCES enrollment.municipalities(id),
  distributor_id  UUID REFERENCES enrollment.distributors(id),
  address         TEXT,
  neighborhood    VARCHAR(100),
  zip_code        VARCHAR(10),
  phone           VARCHAR(20),
  email           VARCHAR(255),
  type            enrollment.school_type DEFAULT 'public',
  active          BOOLEAN DEFAULT TRUE,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ───────────────────────────────────────────────────────────────────────────
-- Tabela: teachers (Professores)
-- ───────────────────────────────────────────────────────────────────────────
CREATE TABLE enrollment.teachers (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  school_id       UUID NOT NULL REFERENCES enrollment.schools(id),
  subject         VARCHAR(100),
  registration_id VARCHAR(50),
  active          BOOLEAN DEFAULT TRUE,
  edition_year    INTEGER NOT NULL DEFAULT 2026,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, school_id, edition_year)
);

-- ───────────────────────────────────────────────────────────────────────────
-- Tabela: students (Alunos)
-- ───────────────────────────────────────────────────────────────────────────
CREATE TABLE enrollment.students (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  school_id       UUID NOT NULL REFERENCES enrollment.schools(id),
  teacher_id      UUID REFERENCES enrollment.teachers(id),
  grade_level     enrollment.grade_level NOT NULL,
  class_name      VARCHAR(20),
  edition_year    INTEGER NOT NULL DEFAULT 2026,
  enrollment_date TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  status          enrollment.enrollment_status DEFAULT 'enrolled',
  completed_at    TIMESTAMPTZ,
  medal           VARCHAR(20),
  final_score     DECIMAL(8,2),
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, edition_year)
);

-- ───────────────────────────────────────────────────────────────────────────
-- Tabela: articulators (Articuladores por Distribuidora)
-- ───────────────────────────────────────────────────────────────────────────
CREATE TABLE enrollment.articulators (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  distributor_id  UUID NOT NULL REFERENCES enrollment.distributors(id),
  active          BOOLEAN DEFAULT TRUE,
  edition_year    INTEGER NOT NULL DEFAULT 2026,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, distributor_id, edition_year)
);

-- ───────────────────────────────────────────────────────────────────────────
-- Tabela: coordinators (Coordenadores por Escola)
-- ───────────────────────────────────────────────────────────────────────────
CREATE TABLE enrollment.coordinators (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id       UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  school_id     UUID NOT NULL REFERENCES enrollment.schools(id),
  active        BOOLEAN DEFAULT TRUE,
  edition_year  INTEGER NOT NULL DEFAULT 2026,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, school_id, edition_year)
);

-- ───────────────────────────────────────────────────────────────────────────
-- Tabela: distributor_admins (Administradores de Distribuidora)
-- ───────────────────────────────────────────────────────────────────────────
CREATE TABLE enrollment.distributor_admins (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  distributor_id  UUID NOT NULL REFERENCES enrollment.distributors(id),
  active          BOOLEAN DEFAULT TRUE,
  edition_year    INTEGER NOT NULL DEFAULT 2026,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, distributor_id, edition_year)
);

-- ───────────────────────────────────────────────────────────────────────────
-- Tabela: student_enrollment_requests (Solicitacoes de Inscricao de Alunos)
-- ───────────────────────────────────────────────────────────────────────────
CREATE TABLE enrollment.student_enrollment_requests (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  school_id       UUID NOT NULL REFERENCES enrollment.schools(id),
  teacher_id      UUID REFERENCES enrollment.teachers(id),
  grade_level     enrollment.grade_level NOT NULL,
  requested_class VARCHAR(20),
  status          enrollment.request_status DEFAULT 'pending',
  reviewed_by     UUID REFERENCES auth.users(id),
  reviewed_at     TIMESTAMPTZ,
  rejection_reason TEXT,
  edition_year    INTEGER NOT NULL DEFAULT 2026,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, school_id, edition_year)
);

-- ───────────────────────────────────────────────────────────────────────────
-- Tabela: school_enrollment_requests (Solicitacoes de Inscricao de Escolas)
-- ───────────────────────────────────────────────────────────────────────────
CREATE TABLE enrollment.school_enrollment_requests (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id           UUID NOT NULL REFERENCES enrollment.schools(id),
  requested_by        UUID NOT NULL REFERENCES auth.users(id),
  coordinator_id      UUID REFERENCES enrollment.coordinators(id),
  estimated_teachers  INTEGER DEFAULT 0,
  estimated_students  INTEGER DEFAULT 0,
  status              enrollment.request_status DEFAULT 'pending',
  reviewed_by         UUID REFERENCES auth.users(id),
  reviewed_at         TIMESTAMPTZ,
  rejection_reason    TEXT,
  edition_year        INTEGER NOT NULL DEFAULT 2026,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(school_id, edition_year)
);

-- ───────────────────────────────────────────────────────────────────────────
-- Indices
-- ───────────────────────────────────────────────────────────────────────────
CREATE INDEX idx_distributors_state ON enrollment.distributors(state_code);
CREATE INDEX idx_distributors_active ON enrollment.distributors(active);

CREATE INDEX idx_schools_state ON enrollment.schools(state_code);
CREATE INDEX idx_schools_city ON enrollment.schools(city);
CREATE INDEX idx_schools_distributor ON enrollment.schools(distributor_id);
CREATE INDEX idx_schools_inep ON enrollment.schools(inep_code);
CREATE INDEX idx_schools_type ON enrollment.schools(type);
CREATE INDEX idx_schools_active ON enrollment.schools(active);

CREATE INDEX idx_teachers_user ON enrollment.teachers(user_id);
CREATE INDEX idx_teachers_school ON enrollment.teachers(school_id);
CREATE INDEX idx_teachers_edition ON enrollment.teachers(edition_year);

CREATE INDEX idx_students_user ON enrollment.students(user_id);
CREATE INDEX idx_students_school ON enrollment.students(school_id);
CREATE INDEX idx_students_teacher ON enrollment.students(teacher_id);
CREATE INDEX idx_students_grade ON enrollment.students(grade_level);
CREATE INDEX idx_students_edition ON enrollment.students(edition_year);
CREATE INDEX idx_students_status ON enrollment.students(status);

CREATE INDEX idx_municipalities_state ON enrollment.municipalities(state_code);

CREATE INDEX idx_student_enrollment_requests_user ON enrollment.student_enrollment_requests(user_id);
CREATE INDEX idx_student_enrollment_requests_school ON enrollment.student_enrollment_requests(school_id);
CREATE INDEX idx_student_enrollment_requests_teacher ON enrollment.student_enrollment_requests(teacher_id);
CREATE INDEX idx_student_enrollment_requests_status ON enrollment.student_enrollment_requests(status);
CREATE INDEX idx_student_enrollment_requests_edition ON enrollment.student_enrollment_requests(edition_year);

CREATE INDEX idx_school_enrollment_requests_school ON enrollment.school_enrollment_requests(school_id);
CREATE INDEX idx_school_enrollment_requests_status ON enrollment.school_enrollment_requests(status);
CREATE INDEX idx_school_enrollment_requests_edition ON enrollment.school_enrollment_requests(edition_year);

-- ───────────────────────────────────────────────────────────────────────────
-- Triggers
-- ───────────────────────────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION enrollment.update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_distributors_updated_at
  BEFORE UPDATE ON enrollment.distributors
  FOR EACH ROW EXECUTE FUNCTION enrollment.update_updated_at();

CREATE TRIGGER trigger_schools_updated_at
  BEFORE UPDATE ON enrollment.schools
  FOR EACH ROW EXECUTE FUNCTION enrollment.update_updated_at();

CREATE TRIGGER trigger_teachers_updated_at
  BEFORE UPDATE ON enrollment.teachers
  FOR EACH ROW EXECUTE FUNCTION enrollment.update_updated_at();

CREATE TRIGGER trigger_students_updated_at
  BEFORE UPDATE ON enrollment.students
  FOR EACH ROW EXECUTE FUNCTION enrollment.update_updated_at();

CREATE TRIGGER trigger_student_enrollment_requests_updated_at
  BEFORE UPDATE ON enrollment.student_enrollment_requests
  FOR EACH ROW EXECUTE FUNCTION enrollment.update_updated_at();

CREATE TRIGGER trigger_school_enrollment_requests_updated_at
  BEFORE UPDATE ON enrollment.school_enrollment_requests
  FOR EACH ROW EXECUTE FUNCTION enrollment.update_updated_at();
