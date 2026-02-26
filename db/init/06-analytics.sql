-- ═══════════════════════════════════════════════════════════════════════════
-- ONEE 2026 - Schema Analytics (Dashboard e Metricas)
-- ═══════════════════════════════════════════════════════════════════════════

-- ───────────────────────────────────────────────────────────────────────────
-- Tabela: daily_metrics (Metricas diarias agregadas)
-- ───────────────────────────────────────────────────────────────────────────
CREATE TABLE analytics.daily_metrics (
  id                  SERIAL PRIMARY KEY,
  metric_date         DATE NOT NULL,
  state_code          CHAR(2),
  distributor_id      UUID,
  school_id           UUID,
  grade_level         VARCHAR(10),

  -- Inscricoes
  total_enrollments       INTEGER DEFAULT 0,
  new_enrollments         INTEGER DEFAULT 0,

  -- Usuarios ativos
  active_students         INTEGER DEFAULT 0,
  active_teachers         INTEGER DEFAULT 0,
  concurrent_peak         INTEGER DEFAULT 0,

  -- Provas
  exams_started           INTEGER DEFAULT 0,
  exams_completed         INTEGER DEFAULT 0,
  avg_exam_score          DECIMAL(5,2),

  -- Conteudo
  content_views           INTEGER DEFAULT 0,
  content_completions     INTEGER DEFAULT 0,

  -- Engajamento
  avg_session_duration    INTEGER DEFAULT 0,
  engagement_rate         DECIMAL(5,2),

  created_at              TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  UNIQUE(metric_date, state_code, distributor_id, school_id, grade_level)
);

-- ───────────────────────────────────────────────────────────────────────────
-- Tabela: hourly_metrics (Metricas por hora - pico)
-- ───────────────────────────────────────────────────────────────────────────
CREATE TABLE analytics.hourly_metrics (
  id                  SERIAL PRIMARY KEY,
  metric_hour         TIMESTAMPTZ NOT NULL,
  concurrent_users    INTEGER DEFAULT 0,
  requests_count      INTEGER DEFAULT 0,
  avg_response_ms     INTEGER DEFAULT 0,
  error_count         INTEGER DEFAULT 0,
  exams_in_progress   INTEGER DEFAULT 0,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ───────────────────────────────────────────────────────────────────────────
-- Tabela: event_log (Log de eventos para analytics)
-- ───────────────────────────────────────────────────────────────────────────
CREATE TABLE analytics.event_log (
  id          BIGSERIAL PRIMARY KEY,
  event_type  VARCHAR(50) NOT NULL,
  event_name  VARCHAR(100) NOT NULL,
  user_id     UUID,
  student_id  UUID,
  school_id   UUID,
  exam_id     UUID,
  content_id  UUID,
  payload     JSONB NOT NULL DEFAULT '{}',
  ip_address  INET,
  user_agent  TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ───────────────────────────────────────────────────────────────────────────
-- Tabela: rankings (Rankings por estado/distribuidora)
-- ───────────────────────────────────────────────────────────────────────────
CREATE TABLE analytics.rankings (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ranking_type    VARCHAR(50) NOT NULL,
  state_code      CHAR(2),
  distributor_id  UUID,
  school_id       UUID,
  grade_level     VARCHAR(10),
  edition_year    INTEGER NOT NULL DEFAULT 2026,

  -- Dados do ranking
  entity_id       UUID NOT NULL,
  entity_type     VARCHAR(50) NOT NULL,
  entity_name     VARCHAR(255),
  score           DECIMAL(10,2) NOT NULL,
  position        INTEGER,

  calculated_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ───────────────────────────────────────────────────────────────────────────
-- Tabela: reports (Relatorios gerados)
-- ───────────────────────────────────────────────────────────────────────────
CREATE TABLE analytics.reports (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  report_type     VARCHAR(100) NOT NULL,
  title           VARCHAR(255) NOT NULL,
  description     TEXT,
  parameters      JSONB DEFAULT '{}',
  file_url        TEXT,
  format          VARCHAR(10) DEFAULT 'pdf',
  status          VARCHAR(20) DEFAULT 'pending',
  generated_by    UUID REFERENCES auth.users(id),
  generated_at    TIMESTAMPTZ,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ───────────────────────────────────────────────────────────────────────────
-- Tabela: kpi_snapshots (Snapshots de KPIs)
-- ───────────────────────────────────────────────────────────────────────────
CREATE TABLE analytics.kpi_snapshots (
  id              SERIAL PRIMARY KEY,
  snapshot_date   DATE NOT NULL,
  edition_year    INTEGER NOT NULL DEFAULT 2026,

  -- KPIs de inscricao
  total_students          INTEGER DEFAULT 0,
  total_teachers          INTEGER DEFAULT 0,
  total_schools           INTEGER DEFAULT 0,
  total_municipalities    INTEGER DEFAULT 0,

  -- KPIs de engajamento
  students_accessed       INTEGER DEFAULT 0,
  students_completed      INTEGER DEFAULT 0,
  completion_rate         DECIMAL(5,2) DEFAULT 0,

  -- KPIs de avaliacao
  total_exams_taken       INTEGER DEFAULT 0,
  avg_score               DECIMAL(5,2) DEFAULT 0,
  medalists               INTEGER DEFAULT 0,

  -- KPIs por medalha
  gold_medals             INTEGER DEFAULT 0,
  silver_medals           INTEGER DEFAULT 0,
  bronze_medals           INTEGER DEFAULT 0,

  created_at              TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  UNIQUE(snapshot_date, edition_year)
);

-- ───────────────────────────────────────────────────────────────────────────
-- Indices
-- ───────────────────────────────────────────────────────────────────────────
CREATE INDEX idx_daily_metrics_date ON analytics.daily_metrics(metric_date);
CREATE INDEX idx_daily_metrics_state ON analytics.daily_metrics(state_code);
CREATE INDEX idx_daily_metrics_distributor ON analytics.daily_metrics(distributor_id);

CREATE INDEX idx_hourly_metrics_hour ON analytics.hourly_metrics(metric_hour);

CREATE INDEX idx_event_log_type ON analytics.event_log(event_type);
CREATE INDEX idx_event_log_user ON analytics.event_log(user_id);
CREATE INDEX idx_event_log_created ON analytics.event_log(created_at);
CREATE INDEX idx_event_log_student ON analytics.event_log(student_id);
CREATE INDEX idx_event_log_school ON analytics.event_log(school_id);

CREATE INDEX idx_rankings_type ON analytics.rankings(ranking_type);
CREATE INDEX idx_rankings_state ON analytics.rankings(state_code);
CREATE INDEX idx_rankings_position ON analytics.rankings(position);

CREATE INDEX idx_reports_type ON analytics.reports(report_type);
CREATE INDEX idx_reports_status ON analytics.reports(status);

CREATE INDEX idx_kpi_snapshots_date ON analytics.kpi_snapshots(snapshot_date);

-- ───────────────────────────────────────────────────────────────────────────
-- Particao para event_log (alto volume)
-- ───────────────────────────────────────────────────────────────────────────
-- Nota: Para producao, considerar particionar por mes

-- ───────────────────────────────────────────────────────────────────────────
-- Views materializadas para dashboard
-- ───────────────────────────────────────────────────────────────────────────

-- View: Resumo por estado
CREATE MATERIALIZED VIEW analytics.state_summary AS
SELECT
  s.state_code,
  COUNT(DISTINCT st.id) as total_students,
  COUNT(DISTINCT t.id) as total_teachers,
  COUNT(DISTINCT s.id) as total_schools,
  COUNT(DISTINCT st.id) FILTER (WHERE st.status = 'completed') as completed_students
FROM enrollment.schools s
LEFT JOIN enrollment.students st ON st.school_id = s.id
LEFT JOIN enrollment.teachers t ON t.school_id = s.id
WHERE s.active = true
GROUP BY s.state_code;

CREATE UNIQUE INDEX idx_state_summary ON analytics.state_summary(state_code);

-- View: Resumo por distribuidora
CREATE MATERIALIZED VIEW analytics.distributor_summary AS
SELECT
  d.id as distributor_id,
  d.name as distributor_name,
  d.state_code,
  COUNT(DISTINCT s.id) as total_schools,
  COUNT(DISTINCT st.id) as total_students,
  COUNT(DISTINCT t.id) as total_teachers
FROM enrollment.distributors d
LEFT JOIN enrollment.schools s ON s.distributor_id = d.id
LEFT JOIN enrollment.students st ON st.school_id = s.id
LEFT JOIN enrollment.teachers t ON t.school_id = s.id
WHERE d.active = true
GROUP BY d.id, d.name, d.state_code;

CREATE UNIQUE INDEX idx_distributor_summary ON analytics.distributor_summary(distributor_id);

-- ───────────────────────────────────────────────────────────────────────────
-- Funcao para refresh de views materializadas
-- ───────────────────────────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION analytics.refresh_summaries()
RETURNS void AS $$
BEGIN
  REFRESH MATERIALIZED VIEW CONCURRENTLY analytics.state_summary;
  REFRESH MATERIALIZED VIEW CONCURRENTLY analytics.distributor_summary;
END;
$$ LANGUAGE plpgsql;
