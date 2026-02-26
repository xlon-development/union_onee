-- ═══════════════════════════════════════════════════════════════════════════
-- ONEE 2026 - Schema Fix (Adiciona colunas faltantes)
-- ═══════════════════════════════════════════════════════════════════════════

-- ───────────────────────────────────────────────────────────────────────────
-- Fix: event_log - adiciona edition_year
-- ───────────────────────────────────────────────────────────────────────────
ALTER TABLE analytics.event_log
ADD COLUMN IF NOT EXISTS edition_year INTEGER DEFAULT 2026;

-- ───────────────────────────────────────────────────────────────────────────
-- Fix: rankings - adiciona colunas scope, scope_id, metadata
-- ───────────────────────────────────────────────────────────────────────────
ALTER TABLE analytics.rankings
ADD COLUMN IF NOT EXISTS scope VARCHAR(50),
ADD COLUMN IF NOT EXISTS scope_id VARCHAR(50),
ADD COLUMN IF NOT EXISTS metadata JSONB DEFAULT '{}';

-- ───────────────────────────────────────────────────────────────────────────
-- Fix: kpi_snapshots - adiciona colunas snapshot_type, period_start, period_end, kpi_data
-- ───────────────────────────────────────────────────────────────────────────
ALTER TABLE analytics.kpi_snapshots
ADD COLUMN IF NOT EXISTS snapshot_type VARCHAR(50) DEFAULT 'daily',
ADD COLUMN IF NOT EXISTS period_start DATE,
ADD COLUMN IF NOT EXISTS period_end DATE,
ADD COLUMN IF NOT EXISTS kpi_data JSONB DEFAULT '{}';

-- Remove NOT NULL constraint from original column (scheduler uses period_start/period_end now)
ALTER TABLE analytics.kpi_snapshots ALTER COLUMN snapshot_date DROP NOT NULL;

-- Create unique index for ON CONFLICT
DROP INDEX IF EXISTS analytics.idx_kpi_snapshots_upsert;
CREATE UNIQUE INDEX idx_kpi_snapshots_upsert
ON analytics.kpi_snapshots (snapshot_type, period_start, period_end, edition_year);

-- ───────────────────────────────────────────────────────────────────────────
-- Fix: hourly_metrics - adiciona colunas para formato pivot
-- ───────────────────────────────────────────────────────────────────────────
ALTER TABLE analytics.hourly_metrics
ADD COLUMN IF NOT EXISTS hour TIMESTAMPTZ,
ADD COLUMN IF NOT EXISTS metric_type VARCHAR(50),
ADD COLUMN IF NOT EXISTS dimension VARCHAR(50),
ADD COLUMN IF NOT EXISTS dimension_value VARCHAR(100),
ADD COLUMN IF NOT EXISTS value DECIMAL(15,2),
ADD COLUMN IF NOT EXISTS edition_year INTEGER DEFAULT 2026,
ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW();

-- Remove NOT NULL constraint from original column (scheduler uses 'hour' now)
ALTER TABLE analytics.hourly_metrics ALTER COLUMN metric_hour DROP NOT NULL;

-- Create unique index for ON CONFLICT (if doesn't exist)
DROP INDEX IF EXISTS analytics.idx_hourly_metrics_upsert;
CREATE UNIQUE INDEX idx_hourly_metrics_upsert
ON analytics.hourly_metrics (hour, metric_type, dimension, dimension_value, edition_year);

-- ───────────────────────────────────────────────────────────────────────────
-- Fix: daily_metrics - adiciona colunas para formato pivot
-- ───────────────────────────────────────────────────────────────────────────
ALTER TABLE analytics.daily_metrics
ADD COLUMN IF NOT EXISTS date DATE,
ADD COLUMN IF NOT EXISTS metric_type VARCHAR(50),
ADD COLUMN IF NOT EXISTS dimension VARCHAR(50),
ADD COLUMN IF NOT EXISTS dimension_value VARCHAR(100),
ADD COLUMN IF NOT EXISTS value DECIMAL(15,2),
ADD COLUMN IF NOT EXISTS edition_year INTEGER DEFAULT 2026,
ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW();

-- Remove NOT NULL constraint from original column (scheduler uses 'date' now)
ALTER TABLE analytics.daily_metrics ALTER COLUMN metric_date DROP NOT NULL;

-- Create unique index for ON CONFLICT (if doesn't exist)
DROP INDEX IF EXISTS analytics.idx_daily_metrics_upsert;
CREATE UNIQUE INDEX idx_daily_metrics_upsert
ON analytics.daily_metrics (date, metric_type, dimension, dimension_value, edition_year);

-- ───────────────────────────────────────────────────────────────────────────
-- Fix: state_summary - convert to regular table (scheduler uses DELETE/INSERT)
-- ───────────────────────────────────────────────────────────────────────────
DROP MATERIALIZED VIEW IF EXISTS analytics.state_summary;
DROP TABLE IF EXISTS analytics.state_summary;
CREATE TABLE IF NOT EXISTS analytics.state_summary (
  id SERIAL PRIMARY KEY,
  state_code VARCHAR(2) NOT NULL,
  total_schools INTEGER DEFAULT 0,
  total_students INTEGER DEFAULT 0,
  total_teachers INTEGER DEFAULT 0,
  active_students INTEGER DEFAULT 0,
  completed_students INTEGER DEFAULT 0,
  avg_score DECIMAL(5,2) DEFAULT 0,
  avg_progress DECIMAL(5,2) DEFAULT 0,
  edition_year INTEGER DEFAULT 2026,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_state_summary_state ON analytics.state_summary(state_code, edition_year);

-- ───────────────────────────────────────────────────────────────────────────
-- Fix: distributor_summary - convert to regular table (scheduler uses DELETE/INSERT)
-- ───────────────────────────────────────────────────────────────────────────
DROP MATERIALIZED VIEW IF EXISTS analytics.distributor_summary;
DROP TABLE IF EXISTS analytics.distributor_summary;
CREATE TABLE IF NOT EXISTS analytics.distributor_summary (
  id SERIAL PRIMARY KEY,
  distributor_id UUID NOT NULL,
  total_municipalities INTEGER DEFAULT 0,
  total_schools INTEGER DEFAULT 0,
  total_students INTEGER DEFAULT 0,
  total_teachers INTEGER DEFAULT 0,
  active_students INTEGER DEFAULT 0,
  avg_score DECIMAL(5,2) DEFAULT 0,
  avg_progress DECIMAL(5,2) DEFAULT 0,
  edition_year INTEGER DEFAULT 2026,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_distributor_summary_dist ON analytics.distributor_summary(distributor_id, edition_year);

-- ───────────────────────────────────────────────────────────────────────────
-- Fix: municipalities - adiciona distributor_id para JOIN no scheduler
-- ───────────────────────────────────────────────────────────────────────────
ALTER TABLE enrollment.municipalities
ADD COLUMN IF NOT EXISTS distributor_id UUID REFERENCES enrollment.distributors(id);
