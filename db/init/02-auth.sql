-- ═══════════════════════════════════════════════════════════════════════════
-- ONEE 2026 - Schema Auth (Gerenciamento de Acesso)
-- ═══════════════════════════════════════════════════════════════════════════

-- Tipos ENUM para roles e status
CREATE TYPE auth.user_role AS ENUM (
  'student',
  'teacher',
  'coordinator',
  'articulator',
  'distributor_admin',
  'admin',
  'super_admin'
);

CREATE TYPE auth.user_status AS ENUM (
  'pending',
  'active',
  'suspended',
  'inactive'
);

-- ───────────────────────────────────────────────────────────────────────────
-- Tabela: users
-- ───────────────────────────────────────────────────────────────────────────
CREATE TABLE auth.users (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email           VARCHAR(255) NOT NULL UNIQUE,
  password_hash   VARCHAR(255) NOT NULL,
  full_name       VARCHAR(255) NOT NULL,
  cpf             VARCHAR(14) UNIQUE,
  phone           VARCHAR(20),
  role            auth.user_role NOT NULL DEFAULT 'student',
  status          auth.user_status NOT NULL DEFAULT 'pending',
  email_verified  BOOLEAN DEFAULT FALSE,
  avatar_url      TEXT,
  last_login_at   TIMESTAMPTZ,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at      TIMESTAMPTZ
);

-- ───────────────────────────────────────────────────────────────────────────
-- Tabela: sessions
-- ───────────────────────────────────────────────────────────────────────────
CREATE TABLE auth.sessions (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  token_hash  VARCHAR(255) NOT NULL UNIQUE,
  ip_address  INET,
  user_agent  TEXT,
  expires_at  TIMESTAMPTZ NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ───────────────────────────────────────────────────────────────────────────
-- Tabela: refresh_tokens
-- ───────────────────────────────────────────────────────────────────────────
CREATE TABLE auth.refresh_tokens (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id       UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  token_hash    VARCHAR(255) NOT NULL UNIQUE,
  expires_at    TIMESTAMPTZ NOT NULL,
  revoked       BOOLEAN DEFAULT FALSE,
  revoked_at    TIMESTAMPTZ,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ───────────────────────────────────────────────────────────────────────────
-- Tabela: permissions (RBAC)
-- ───────────────────────────────────────────────────────────────────────────
CREATE TABLE auth.permissions (
  id        SERIAL PRIMARY KEY,
  role      auth.user_role NOT NULL,
  resource  VARCHAR(100) NOT NULL,
  action    VARCHAR(50) NOT NULL,
  UNIQUE(role, resource, action)
);

-- ───────────────────────────────────────────────────────────────────────────
-- Tabela: password_resets
-- ───────────────────────────────────────────────────────────────────────────
CREATE TABLE auth.password_resets (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  token_hash  VARCHAR(255) NOT NULL,
  expires_at  TIMESTAMPTZ NOT NULL,
  used        BOOLEAN DEFAULT FALSE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ───────────────────────────────────────────────────────────────────────────
-- Indices
-- ───────────────────────────────────────────────────────────────────────────
CREATE INDEX idx_users_email ON auth.users(email);
CREATE INDEX idx_users_cpf ON auth.users(cpf);
CREATE INDEX idx_users_role ON auth.users(role);
CREATE INDEX idx_users_status ON auth.users(status);
CREATE INDEX idx_users_deleted ON auth.users(deleted_at) WHERE deleted_at IS NULL;

CREATE INDEX idx_sessions_user ON auth.sessions(user_id);
CREATE INDEX idx_sessions_expires ON auth.sessions(expires_at);
CREATE INDEX idx_sessions_token ON auth.sessions(token_hash);

CREATE INDEX idx_refresh_tokens_user ON auth.refresh_tokens(user_id);
CREATE INDEX idx_refresh_tokens_expires ON auth.refresh_tokens(expires_at);

CREATE INDEX idx_password_resets_user ON auth.password_resets(user_id);
CREATE INDEX idx_password_resets_expires ON auth.password_resets(expires_at);

-- ───────────────────────────────────────────────────────────────────────────
-- Trigger: updated_at automatico
-- ───────────────────────────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION auth.update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_users_updated_at
  BEFORE UPDATE ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION auth.update_updated_at();

-- ───────────────────────────────────────────────────────────────────────────
-- Permissoes iniciais (RBAC)
-- ───────────────────────────────────────────────────────────────────────────
INSERT INTO auth.permissions (role, resource, action) VALUES
  -- Student permissions
  ('student', 'exams', 'take'),
  ('student', 'exams', 'view_results'),
  ('student', 'content', 'view'),
  ('student', 'progress', 'view'),
  ('student', 'profile', 'edit'),

  -- Teacher permissions
  ('teacher', 'exams', 'take'),
  ('teacher', 'exams', 'view_results'),
  ('teacher', 'content', 'view'),
  ('teacher', 'students', 'view'),
  ('teacher', 'students', 'enroll'),
  ('teacher', 'reports', 'view'),
  ('teacher', 'profile', 'edit'),

  -- Coordinator permissions
  ('coordinator', 'schools', 'manage'),
  ('coordinator', 'teachers', 'manage'),
  ('coordinator', 'students', 'view'),
  ('coordinator', 'reports', 'view'),
  ('coordinator', 'reports', 'export'),

  -- Articulator permissions
  ('articulator', 'schools', 'view'),
  ('articulator', 'teachers', 'view'),
  ('articulator', 'reports', 'view'),
  ('articulator', 'distributor', 'manage'),

  -- Distributor Admin permissions
  ('distributor_admin', 'distributor', 'manage'),
  ('distributor_admin', 'schools', 'manage'),
  ('distributor_admin', 'reports', 'view'),
  ('distributor_admin', 'reports', 'export'),

  -- Admin permissions
  ('admin', 'users', 'manage'),
  ('admin', 'schools', 'manage'),
  ('admin', 'exams', 'manage'),
  ('admin', 'content', 'manage'),
  ('admin', 'reports', 'all'),
  ('admin', 'system', 'configure'),

  -- Super Admin permissions
  ('super_admin', 'all', 'all');
