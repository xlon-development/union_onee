-- ═══════════════════════════════════════════════════════════════════════════
-- ONEE 2026 - Schemas e Extensoes
-- ═══════════════════════════════════════════════════════════════════════════

-- Extensoes necessarias
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Schemas por modulo
CREATE SCHEMA IF NOT EXISTS auth;
CREATE SCHEMA IF NOT EXISTS enrollment;
CREATE SCHEMA IF NOT EXISTS assessment;
CREATE SCHEMA IF NOT EXISTS pedagogy;
CREATE SCHEMA IF NOT EXISTS analytics;

-- Comentarios
COMMENT ON SCHEMA auth IS 'Gerenciamento de acesso: usuarios, sessoes, permissoes (RBAC)';
COMMENT ON SCHEMA enrollment IS 'Inscricoes: alunos, professores, escolas, distribuidoras';
COMMENT ON SCHEMA assessment IS 'Avaliacoes: provas, questoes, submissoes';
COMMENT ON SCHEMA pedagogy IS 'Pedagogico: trilhas, conteudos, progresso';
COMMENT ON SCHEMA analytics IS 'Analytics: metricas, eventos, dashboards';
