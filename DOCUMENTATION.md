# ONEE 2026 - Olimpiada Nacional de Eficiencia Energetica

## Documentacao Completa do Sistema

---

## 1. Visao Geral

A **ONEE (Olimpiada Nacional de Eficiencia Energetica)** e uma plataforma educacional online desenvolvida para promover o aprendizado sobre eficiencia energetica entre estudantes brasileiros. O sistema foi projetado para suportar **100.000 usuarios concorrentes** e oferece:

- Trilhas de aprendizado interativas com videos, materiais e atividades
- Sistema de provas online com correcao automatica
- Rankings e gamificacao para engajamento
- Dashboards para diferentes perfis de usuario
- Gestao de inscricoes e matriculas

### 1.1 Cores Oficiais ONEE
- **Primaria (Verde ONEE):** `#abc918`
- **Secundaria (Azul):** `#219bd7`
- **Destaque (Vermelho):** `#d6101e`

---

## 2. Arquitetura do Sistema

### 2.1 Stack Tecnologico

| Camada | Tecnologia | Versao |
|--------|------------|--------|
| Frontend | Next.js (App Router) | 14.x |
| Backend | Fastify + TypeScript | 4.x |
| Banco de Dados | PostgreSQL | 16.x |
| Cache | Redis | 7.x |
| Containerizacao | Docker + Docker Compose | - |
| Gerenciador de Estado | Zustand | 4.x |
| Estilizacao | TailwindCSS | 3.x |
| Validacao | Zod | 3.x |
| HTTP Client | Axios | 1.x |

### 2.2 Portas e Servicos

| Servico | Porta | Descricao |
|---------|-------|-----------|
| PostgreSQL | 5452 | Banco de dados principal |
| Redis | 6399 | Cache e sessoes |
| Backend API | 3020 | API REST |
| Frontend | 3021 | Interface do usuario |

### 2.3 Estrutura de Pastas

```
unione_onee/
├── backend/
│   └── src/
│       ├── config/         # Configuracoes (DB, Redis)
│       ├── middleware/     # Autenticacao, CORS
│       ├── modules/        # Modulos de negocio
│       │   ├── auth/       # Autenticacao
│       │   ├── enrollment/ # Matriculas
│       │   ├── pedagogy/   # Conteudo educacional
│       │   ├── assessment/ # Provas
│       │   └── analytics/  # Dashboards
│       ├── types/          # TypeScript types
│       └── utils/          # Utilitarios
├── frontend/
│   └── src/
│       ├── app/            # Next.js App Router
│       │   ├── (auth)/     # Paginas de autenticacao
│       │   └── (dashboard)/ # Dashboard por role
│       │       ├── aluno/
│       │       ├── professor/
│       │       ├── coordenador/
│       │       ├── articulador/
│       │       └── distribuidora/
│       ├── components/     # Componentes React
│       ├── lib/            # APIs, utilidades
│       └── stores/         # Estado global (Zustand)
├── db/
│   └── init/               # Scripts SQL de inicializacao
└── docker-compose.yml
```

---

## 3. Perfis de Usuario (Roles)

O sistema suporta 7 perfis de usuario com permissoes distintas:

| Role | Descricao | Funcionalidades |
|------|-----------|-----------------|
| `student` | Aluno | Trilhas, provas, ranking, progresso |
| `teacher` | Professor | Gestao de turmas, aprovacao de alunos |
| `coordinator` | Coordenador | Gestao de escolas, aprovacao de inscricoes |
| `articulator` | Articulador | Suporte regional, monitoramento |
| `distributor_admin` | Admin Distribuidora | Gestao de municipios |
| `admin` | Administrador | Gestao geral do sistema |
| `super_admin` | Super Admin | Acesso total |

---

## 4. Modulos do Sistema

### 4.1 Modulo de Autenticacao (`auth`)

**Endpoints:**
- `POST /api/v1/auth/register` - Registro de usuario
- `POST /api/v1/auth/login` - Login
- `POST /api/v1/auth/logout` - Logout
- `POST /api/v1/auth/refresh` - Renovacao de token
- `GET /api/v1/auth/me` - Perfil do usuario
- `PATCH /api/v1/auth/me` - Atualizar perfil
- `POST /api/v1/auth/change-password` - Alterar senha

**Seguranca:**
- JWT Access Token (15 minutos)
- Refresh Token (7 dias)
- Senha com bcrypt (12 rounds)
- Rate limiting

### 4.2 Modulo de Enrollment (`enrollment`)

Gerencia hierarquia: Distribuidoras > Municipios > Escolas > Professores > Alunos

**Endpoints principais:**
- `GET /api/v1/enrollment/distributors` - Listar distribuidoras
- `GET /api/v1/enrollment/schools` - Listar escolas
- `GET /api/v1/enrollment/municipalities` - Listar municipios
- `POST /api/v1/enrollment/students` - Matricular aluno

**Fluxos de aprovacao:**
- Professor aprova alunos na turma
- Coordenador aprova escolas na ONEE

**Tabelas:**
- `enrollment.distributors`
- `enrollment.municipalities`
- `enrollment.schools`
- `enrollment.teachers`
- `enrollment.students`
- `enrollment.student_enrollment_requests`
- `enrollment.school_enrollment_requests`

### 4.3 Modulo de Pedagogia (`pedagogy`)

Gerencia conteudo educacional: Trilhas > Modulos > Conteudos

**Endpoints principais:**
- `GET /api/v1/pedagogy/paths` - Listar trilhas
- `GET /api/v1/pedagogy/paths/:id` - Detalhes da trilha
- `GET /api/v1/pedagogy/contents/:id` - Detalhes do conteudo
- `POST /api/v1/pedagogy/contents/:id/start` - Iniciar conteudo
- `POST /api/v1/pedagogy/contents/:id/complete` - Completar conteudo
- `POST /api/v1/pedagogy/contents/:id/video-progress` - Salvar progresso de video
- `GET /api/v1/pedagogy/contents/:id/video-progress` - Obter progresso de video
- `GET /api/v1/pedagogy/progress` - Progresso do aluno

**Tipos de conteudo:**
- `video` - Video com player customizado e salvamento de posicao
- `material` - Material de leitura
- `game` - Jogo interativo
- `activity` - Atividade pratica
- `pdf` - Documento PDF
- `external_link` - Link externo
- `interactive` - Conteudo interativo

**Tabelas:**
- `pedagogy.learning_paths`
- `pedagogy.modules`
- `pedagogy.contents`
- `pedagogy.student_progress`
- `pedagogy.path_progress`
- `pedagogy.helpers`

### 4.4 Modulo de Avaliacao (`assessment`)

Sistema de provas online com correcao automatica.

**Endpoints principais:**
- `GET /api/v1/assessment/exams/available` - Provas disponiveis
- `GET /api/v1/assessment/exams/:id` - Detalhes da prova
- `GET /api/v1/assessment/exams/:id/start` - Iniciar prova
- `POST /api/v1/assessment/exams/:id/draft` - Salvar rascunho
- `POST /api/v1/assessment/exams/:id/submit` - Submeter prova
- `GET /api/v1/assessment/exams/:id/results` - Resultados
- `GET /api/v1/assessment/submissions/me` - Minhas submissoes

**Tipos de questao:**
- `multiple_choice` - Multipla escolha
- `true_false` - Verdadeiro/Falso
- `matching` - Associacao
- `fill_blank` - Preencher lacunas

**Tabelas:**
- `assessment.exams`
- `assessment.questions`
- `assessment.question_options`
- `assessment.submissions`
- `assessment.answers`

### 4.5 Modulo de Analytics (`analytics`)

Dashboards e metricas em tempo real.

**Endpoints principais:**
- `GET /api/v1/analytics/dashboard` - Dashboard geral
- `GET /api/v1/analytics/dashboard/states` - Resumo por estado
- `GET /api/v1/analytics/dashboard/distributors` - Resumo por distribuidora
- `GET /api/v1/analytics/rankings/students` - Ranking de alunos
- `GET /api/v1/analytics/rankings/schools` - Ranking de escolas
- `GET /api/v1/analytics/realtime` - Metricas em tempo real

**Tabelas:**
- `analytics.user_events`
- `analytics.daily_metrics`
- `analytics.school_metrics`
- `analytics.state_metrics`

---

## 5. Banco de Dados

### 5.1 Schemas

O banco de dados e organizado em schemas para melhor organizacao:

- `auth` - Usuarios e autenticacao
- `enrollment` - Matriculas e hierarquia
- `pedagogy` - Conteudo educacional
- `assessment` - Provas e avaliacoes
- `analytics` - Metricas e dashboards

### 5.2 Principais ENUMs

```sql
-- Roles de usuario
auth.user_role: super_admin, admin, coordinator, articulator,
                distributor_admin, teacher, student

-- Series escolares
enrollment.grade_level: 6, 7, 8, 9

-- Tipos de conteudo
pedagogy.content_type: material, video, game, activity,
                       external_link, pdf, interactive

-- Status de progresso
pedagogy.progress_status: not_started, in_progress, completed

-- Status de inscricao
enrollment.request_status: pending, approved, rejected
```

### 5.3 Scripts de Inicializacao

Os scripts SQL sao executados na ordem:

1. `01-schemas.sql` - Criacao de schemas
2. `02-auth.sql` - Tabelas de autenticacao
3. `03-enrollment.sql` - Tabelas de matricula
4. `04-assessment.sql` - Tabelas de avaliacao
5. `05-pedagogy.sql` - Tabelas de pedagogia
6. `06-analytics.sql` - Tabelas de analytics
7. `07-seed-users.sql` - Usuarios de teste
8. `08-seed-content.sql` - Conteudo de teste
9. `09-seed-enrollment.sql` - Matriculas de teste
10. `10-seed-progress.sql` - Progresso de teste
11. `11-seed-enrollment-requests.sql` - Inscricoes pendentes

---

## 6. Frontend - Paginas por Role

### 6.1 Aluno (`/aluno`)
- `/dashboard` - Painel inicial com progresso
- `/trilhas` - Lista de trilhas de aprendizado
- `/trilhas/[id]` - Detalhes da trilha com modulos
- `/trilhas/[id]/conteudo/[contentId]` - Visualizacao de conteudo (video player, PDF, etc)
- `/provas` - Provas disponiveis
- `/ranking` - Ranking de alunos
- `/progresso` - Progresso detalhado

### 6.2 Professor (`/professor`)
- `/dashboard` - Painel com estatisticas das turmas
- `/turmas` - Gestao de turmas
- `/inscricoes` - Aprovacao de alunos

### 6.3 Coordenador (`/coordenador`)
- `/dashboard` - Painel com estatisticas da escola
- `/escolas` - Gestao de escolas
- `/professores` - Gestao de professores
- `/inscricoes` - Aprovacao de escolas

### 6.4 Articulador (`/articulador`)
- `/dashboard` - Painel regional
- `/escolas` - Escolas da regiao
- `/relatorios` - Relatorios de desempenho

### 6.5 Distribuidora (`/distribuidora`)
- `/dashboard` - Painel da distribuidora
- `/municipios` - Municipios atendidos
- `/escolas` - Escolas por municipio
- `/relatorios` - Relatorios gerais

---

## 7. Componentes Principais

### 7.1 VideoPlayer
Player de video customizado com:
- Salvamento automatico de posicao
- Controles de volume e tela cheia
- Indicador de conclusao (90% assistido)
- Skip +/- 10 segundos
- Barra de progresso interativa

### 7.2 DashboardLayout
Layout padrao com:
- Sidebar responsiva com navegacao por role
- Header com perfil do usuario
- Notificacoes

### 7.3 Componentes UI
- `Card`, `CardHeader`, `CardTitle`, `CardContent`
- `Button` (variants: primary, secondary, gradient, success, destructive)
- `Input`, `Select`
- Spinners e estados de loading

---

## 8. Autenticacao e Autorizacao

### 8.1 Fluxo de Login
1. Usuario envia email/senha
2. Backend valida credenciais
3. Gera Access Token (JWT, 15min) e Refresh Token (7 dias)
4. Frontend armazena tokens no localStorage
5. Axios interceptor adiciona token em todas as requisicoes

### 8.2 Refresh Token
1. Axios interceptor detecta erro 401
2. Tenta renovar usando refresh token
3. Se sucesso, repete requisicao original
4. Se falha, redireciona para login

### 8.3 Middleware de Autorizacao
```typescript
// Protege rota para roles especificos
app.get('/admin/users', {
  preHandler: requireRoles('admin', 'super_admin'),
}, handler);
```

---

## 9. Escalabilidade para 100.000 Usuarios Concorrentes

### 9.1 Estrategias de Backend

**Cache Redis:**
- Trilhas de aprendizado (TTL: 10 min)
- Perfis de usuario (TTL: 5 min)
- Rankings (TTL: 1 min)

**Pool de Conexoes:**
```javascript
const pool = new Pool({
  max: 100,           // Conexoes maximas
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});
```

**Rate Limiting:**
```javascript
// 100 requisicoes por minuto por IP
app.register(rateLimit, {
  max: 100,
  timeWindow: '1 minute',
});
```

### 9.2 Estrategias de Banco de Dados

**Indices Otimizados:**
```sql
-- Indices para queries frequentes
CREATE INDEX idx_students_user ON enrollment.students(user_id);
CREATE INDEX idx_progress_student ON pedagogy.student_progress(student_id);
CREATE INDEX idx_submissions_user ON assessment.submissions(user_id);
```

**Particionamento:**
- Tabelas de analytics particionadas por data
- Tabelas de progresso particionadas por ano_edicao

### 9.3 Estrategias de Frontend

**Code Splitting:**
- Lazy loading de paginas
- Componentes carregados sob demanda

**Otimizacao de Assets:**
- Imagens otimizadas com Next.js Image
- Bundle splitting automatico

**Estado Local:**
- Zustand para estado global minimo
- React Query para cache de dados da API

### 9.4 Infraestrutura Recomendada para Producao

```
                    ┌─────────────────┐
                    │   CloudFlare    │
                    │   (CDN + WAF)   │
                    └────────┬────────┘
                             │
                    ┌────────▼────────┐
                    │  Load Balancer  │
                    │    (HAProxy)    │
                    └────────┬────────┘
                             │
         ┌───────────────────┼───────────────────┐
         │                   │                   │
┌────────▼────────┐ ┌────────▼────────┐ ┌────────▼────────┐
│   Backend #1    │ │   Backend #2    │ │   Backend #3    │
│   (Fastify)     │ │   (Fastify)     │ │   (Fastify)     │
└────────┬────────┘ └────────┬────────┘ └────────┬────────┘
         │                   │                   │
         └───────────────────┼───────────────────┘
                             │
              ┌──────────────┼──────────────┐
              │              │              │
     ┌────────▼────┐  ┌──────▼──────┐  ┌───▼────┐
     │  PostgreSQL │  │    Redis    │  │  Redis │
     │   Primary   │  │   Primary   │  │ Replica│
     └──────┬──────┘  └─────────────┘  └────────┘
            │
     ┌──────▼──────┐
     │  PostgreSQL │
     │   Replica   │
     └─────────────┘
```

**Recursos Minimos por Servico:**
- Backend (x3): 4 vCPU, 8GB RAM
- PostgreSQL: 8 vCPU, 32GB RAM, SSD
- Redis: 2 vCPU, 8GB RAM
- Load Balancer: 2 vCPU, 4GB RAM

### 9.5 Monitoramento

**Metricas a Monitorar:**
- Tempo de resposta das APIs (P50, P95, P99)
- Uso de CPU/RAM dos servicos
- Conexoes ativas do banco
- Cache hit rate do Redis
- Erros 5xx por minuto

**Ferramentas Sugeridas:**
- Prometheus + Grafana para metricas
- ELK Stack para logs
- Sentry para erros do frontend

---

## 10. Como Executar

### 10.1 Pre-requisitos
- Docker e Docker Compose
- Node.js 18+
- npm ou yarn

### 10.2 Desenvolvimento

```bash
# Subir banco de dados e Redis
docker-compose up -d

# Backend
cd backend
npm install
npm run dev

# Frontend (em outro terminal)
cd frontend
npm install
npm run dev
```

### 10.3 Usuarios de Teste

| Email | Senha | Role |
|-------|-------|------|
| super@onee.org.br | Onee@2026 | super_admin |
| admin@onee.org.br | Onee@2026 | admin |
| coord@escola1.edu.br | Escola@2026 | coordinator |
| prof.maria@escola1.edu.br | Prof@2026 | teacher |
| joao.silva@aluno.edu.br | Aluno@2026 | student |

---

## 11. Proximos Passos

### 11.1 Funcionalidades Pendentes
- [ ] Sistema de notificacoes push
- [ ] Relatorios PDF exportaveis
- [ ] Integracao com LTI (Moodle)
- [ ] App mobile (React Native)
- [ ] Modo offline para areas sem internet

### 11.2 Melhorias de Performance
- [ ] Implementar GraphQL para queries complexas
- [ ] WebSockets para atualizacoes em tempo real
- [ ] Service Workers para cache offline
- [ ] Compressao Brotli nas respostas

### 11.3 Seguranca
- [ ] 2FA para administradores
- [ ] Auditoria de acoes administrativas
- [ ] Criptografia de dados sensiveis
- [ ] Testes de penetracao

---

## 12. Contato e Suporte

Para suporte tecnico ou duvidas sobre o sistema:
- Email: suporte@onee.org.br
- Documentacao API: /api/docs

---

*Documento atualizado em: Fevereiro 2026*
*Versao: 1.0.0*
