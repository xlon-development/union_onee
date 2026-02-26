# ONEE 2026 - Olimpiada Nacional de Eficiencia Energetica

Plataforma integrada para a Olimpiada Nacional de Eficiencia Energetica, desenvolvida para o Instituto ABRADEE.

## Arquitetura

```
┌─────────────────────────────────────────────────────────────┐
│                      Nginx (Reverse Proxy)                   │
│                    Rate Limiting + SSL                       │
└────────────────────────┬────────────────────────────────────┘
                         │
         ┌───────────────┴───────────────┐
         │                               │
┌────────┴────────┐           ┌──────────┴──────────┐
│   Frontend      │           │   API Backend       │
│   (Next.js)     │           │   (Fastify)         │
│   Port: 3001    │           │   Port: 3000        │
└─────────────────┘           └──────────┬──────────┘
                                         │
              ┌──────────────────────────┼──────────────────────────┐
              │                          │                          │
    ┌─────────┴─────────┐    ┌───────────┴───────────┐    ┌────────┴────────┐
    │   PostgreSQL 16   │    │       Redis 7         │    │      MinIO      │
    │   Port: 5432      │    │    Port: 6379         │    │   Port: 9000    │
    │   (Banco de Dados)│    │  (Cache + Sessions)   │    │   (Storage)     │
    └───────────────────┘    └───────────────────────┘    └─────────────────┘
```

## Modulos

1. **Autenticacao (Auth)** - JWT + Redis Sessions com RBAC
2. **Inscricoes (Enrollment)** - Alunos, professores, escolas, distribuidoras
3. **Avaliacoes (Assessment)** - Provas, questoes, motor "Erro Zero"
4. **Pedagogico (Pedagogy)** - Trilhas, conteudos, progresso
5. **Analytics** - Dashboard, metricas em tempo real

## Requisitos

- Docker & Docker Compose
- Node.js 20+
- npm 10+

## Instalacao

1. Clone o repositorio:
```bash
git clone <repo-url>
cd unione_onee
```

2. Configure as variaveis de ambiente:
```bash
cp .env.example .env
# Edite o .env com suas configuracoes
```

3. Inicie os servicos Docker:
```bash
docker-compose up -d
```

4. Instale as dependencias:
```bash
npm install
```

5. Execute as migrations:
```bash
npm run db:migrate
```

6. Inicie o desenvolvimento:
```bash
npm run dev
```

## URLs

- **Frontend**: http://localhost:3001
- **API**: http://localhost:3000
- **Swagger Docs**: http://localhost:3000/docs
- **MinIO Console**: http://localhost:9001
- **Grafana**: http://localhost:3002
- **Prometheus**: http://localhost:9090

## Estrutura do Projeto

```
unione_onee/
├── backend/                 # API Fastify
│   ├── src/
│   │   ├── config/         # Configuracoes (DB, Redis, env)
│   │   ├── middleware/     # Auth, error handling
│   │   ├── modules/        # Modulos (auth, enrollment, etc.)
│   │   ├── types/          # TypeScript types
│   │   └── utils/          # Helpers
│   └── package.json
├── frontend/               # Next.js App
│   ├── src/
│   │   ├── app/           # App Router pages
│   │   ├── components/    # React components
│   │   ├── hooks/         # Custom hooks
│   │   └── lib/           # API client, store
│   └── package.json
├── db/                     # Database
│   └── init/              # SQL schemas
├── nginx/                  # Nginx config
├── monitoring/             # Prometheus config
├── docker-compose.yml
└── package.json           # Workspace root
```

## Scripts

```bash
# Desenvolvimento
npm run dev              # Inicia backend e frontend
npm run dev:backend      # Apenas backend
npm run dev:frontend     # Apenas frontend

# Docker
npm run docker:up        # Inicia containers
npm run docker:down      # Para containers
npm run docker:logs      # Ver logs

# Database
npm run db:migrate       # Executar migrations
npm run db:seed          # Popular com dados de teste

# Build
npm run build            # Build de producao
```

## API Endpoints

### Autenticacao
- `POST /api/v1/auth/register` - Cadastro
- `POST /api/v1/auth/login` - Login
- `POST /api/v1/auth/logout` - Logout
- `POST /api/v1/auth/refresh` - Renovar token
- `GET /api/v1/auth/me` - Dados do usuario

### Inscricoes
- `GET /api/v1/enrollment/distributors` - Listar distribuidoras
- `GET /api/v1/enrollment/schools` - Listar escolas
- `POST /api/v1/enrollment/students` - Inscrever aluno
- `POST /api/v1/enrollment/students/bulk` - Inscricao em lote

### Avaliacoes
- `GET /api/v1/assessment/exams/available` - Provas disponiveis
- `GET /api/v1/assessment/exams/:id/start` - Iniciar prova
- `POST /api/v1/assessment/exams/:id/submit` - Submeter prova
- `GET /api/v1/assessment/exams/:id/results` - Resultados

### Pedagogico
- `GET /api/v1/pedagogy/paths` - Trilhas de aprendizado
- `GET /api/v1/pedagogy/paths/:id` - Detalhes da trilha
- `POST /api/v1/pedagogy/contents/:id/complete` - Marcar como concluido
- `GET /api/v1/pedagogy/progress` - Progresso do aluno

### Analytics
- `GET /api/v1/analytics/dashboard` - Dashboard principal
- `GET /api/v1/analytics/rankings/students` - Ranking de alunos
- `GET /api/v1/analytics/realtime` - Metricas em tempo real

## Design System

O frontend utiliza o design system customizado localizado em `C:\Users\User\Development\design-system`, baseado no shadcn/ui com tema Databox.

Principais caracteristicas:
- Cores: Primary (roxo #7a00df), Accent (ciano #0693e3), Success (verde #00d084)
- Botoes pill-shaped (border-radius: 9999px)
- Suporte a dark mode
- Componentes: buttons, cards, forms, tables, modals, etc.

## Licenca

Circulacao Interna - Instituto ABRADEE
