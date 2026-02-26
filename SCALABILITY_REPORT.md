# ONEE 2026 - Relatorio de Escalabilidade

## Analise para 100.000 Usuarios Concorrentes

---

## 1. Resumo Executivo

Este relatorio analisa a capacidade da arquitetura ONEE para suportar **100.000 usuarios concorrentes** e documenta as melhorias implementadas.

### Status: APROVADO COM MELHORIAS

A arquitetura atual, com as otimizacoes aplicadas, esta preparada para suportar a carga estimada.

---

## 2. Analise de Componentes

### 2.1 PostgreSQL (Banco de Dados)

#### Configuracao Anterior (DEV)
```javascript
max: 20 conexoes
memory: 2GB
```

#### Configuracao Otimizada (PROD)
```javascript
max_connections: 500
shared_buffers: 4GB
effective_cache_size: 12GB
work_mem: 20MB
max_parallel_workers: 8
```

#### Calculo de Capacidade
- 3 instancias backend x 100 conexoes = 300 conexoes ativas
- Margem de seguranca: 500 conexoes totais
- **Status: ADEQUADO**

### 2.2 Redis (Cache e Sessoes)

#### Configuracao Anterior (DEV)
```
maxmemory: 512MB
maxclients: default (10000)
```

#### Configuracao Otimizada (PROD)
```
maxmemory: 4GB
maxclients: 10000
tcp-backlog: 511
```

#### Calculo de Capacidade
- 100k sessoes x ~1KB por sessao = ~100MB para sessoes
- Cache de trilhas, rankings, dashboards = ~500MB
- Margem para crescimento: 4GB total
- **Status: ADEQUADO**

### 2.3 Backend (Fastify)

#### Configuracao Anterior
- 1 instancia
- Rate limit: 100 req/min

#### Configuracao Otimizada
- 3 instancias com load balancing
- Rate limit: 200 req/min por IP
- Connection pooling otimizado

#### Calculo de Capacidade
- 100k usuarios / 3 backends = ~33k por instancia
- Considerando 10% ativos simultaneamente = 3.3k req/s por instancia
- Fastify suporta 30k+ req/s
- **Status: ADEQUADO**

---

## 3. Arquitetura de Producao

```
                         ┌─────────────────────────┐
                         │      CloudFlare CDN     │
                         │   (Cache + WAF + DDoS)  │
                         └───────────┬─────────────┘
                                     │
                         ┌───────────▼─────────────┐
                         │        HAProxy          │
                         │    (Load Balancer)      │
                         │   Round Robin + Health  │
                         └───────────┬─────────────┘
                                     │
         ┌───────────────────────────┼───────────────────────────┐
         │                           │                           │
┌────────▼────────┐        ┌────────▼────────┐        ┌────────▼────────┐
│   Backend #1    │        │   Backend #2    │        │   Backend #3    │
│   4 vCPU, 4GB   │        │   4 vCPU, 4GB   │        │   4 vCPU, 4GB   │
│   Pool: 100 DB  │        │   Pool: 100 DB  │        │   Pool: 100 DB  │
└────────┬────────┘        └────────┬────────┘        └────────┬────────┘
         │                           │                           │
         └───────────────────────────┼───────────────────────────┘
                                     │
                  ┌──────────────────┼──────────────────┐
                  │                  │                  │
         ┌────────▼────────┐ ┌──────▼──────┐  ┌───────▼───────┐
         │    PostgreSQL   │ │    Redis    │  │    MinIO      │
         │     Primary     │ │   Primary   │  │  (Arquivos)   │
         │  8 vCPU, 16GB   │ │  4 vCPU,6GB │  │   2 vCPU,4GB  │
         │  500 conexoes   │ │  10k clients│  │               │
         └────────┬────────┘ └──────┬──────┘  └───────────────┘
                  │                  │
         ┌────────▼────────┐ ┌──────▼──────┐
         │    PostgreSQL   │ │    Redis    │
         │     Replica     │ │   Replica   │
         │  (Read-only)    │ │  (Read-only)│
         └─────────────────┘ └─────────────┘
```

---

## 4. Recursos Minimos por Servico

| Servico | vCPU | RAM | Disco |
|---------|------|-----|-------|
| HAProxy | 2 | 1GB | 10GB |
| Backend (x3) | 4 | 4GB | 20GB |
| PostgreSQL Primary | 8 | 16GB | 500GB SSD |
| PostgreSQL Replica | 4 | 8GB | 500GB SSD |
| Redis Primary | 4 | 6GB | 50GB SSD |
| Redis Replica | 2 | 6GB | 50GB SSD |
| MinIO | 2 | 4GB | 1TB |
| Prometheus | 1 | 2GB | 100GB |
| Grafana | 1 | 1GB | 20GB |
| **TOTAL** | **32** | **52GB** | **2.3TB** |

---

## 5. Melhorias Implementadas

### 5.1 Configuracao do Pool de Banco de Dados
**Arquivo:** `backend/src/config/database.ts`
```typescript
const pool = new Pool({
  min: env.DB_POOL_MIN,      // 10-20 conexoes minimas
  max: env.DB_POOL_MAX,      // 100 conexoes maximas
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 5000,
  statement_timeout: 30000,
  query_timeout: 30000,
});
```

### 5.2 Configuracao do Redis
**Arquivo:** `backend/src/config/redis.ts`
```typescript
const redisConfig = {
  enableReadyCheck: true,
  enableOfflineQueue: true,
  connectTimeout: 10000,
  commandTimeout: 5000,
  keepAlive: 30000,
};
```

### 5.3 Novas Variaveis de Ambiente
**Arquivo:** `backend/src/config/env.ts`
```typescript
DB_POOL_MIN: 10
DB_POOL_MAX: 100
DB_IDLE_TIMEOUT: 30000
DB_CONNECTION_TIMEOUT: 5000
```

### 5.4 Docker Compose de Producao
**Arquivo:** `docker-compose.prod.yml`
- 3 instancias de backend
- PostgreSQL otimizado (500 conexoes, 4GB shared_buffers)
- Redis otimizado (4GB, 10k clientes)
- HAProxy para load balancing
- Replicas para leitura

---

## 6. Estrategias de Cache

### 6.1 Cache Redis Implementado

| Chave | TTL | Descricao |
|-------|-----|-----------|
| `cache:paths:*` | 600s | Trilhas de aprendizado |
| `session:*` | 86400s | Sessoes de usuario |
| `ratelimit:*` | 60s | Controle de requisicoes |
| `lock:exam:*` | 300s | Locks de prova |
| `concurrent:*` | 86400s | Contadores HyperLogLog |

### 6.2 Cache HTTP Recomendado

```
# CloudFlare/CDN
/api/v1/pedagogy/paths         Cache: 5min
/api/v1/analytics/rankings     Cache: 1min
/static/*                      Cache: 1 ano
```

---

## 7. Monitoramento

### 7.1 Metricas Criticas

| Metrica | Limite Alerta | Limite Critico |
|---------|---------------|----------------|
| CPU Backend | 70% | 90% |
| RAM Backend | 80% | 95% |
| Conexoes DB | 400 | 480 |
| Redis Memory | 3GB | 3.5GB |
| Latencia P99 | 500ms | 1000ms |
| Erros 5xx/min | 10 | 50 |

### 7.2 Endpoints de Health
- `GET /health` - Status dos servicos
- `GET /metrics` - Metricas Prometheus

---

## 8. Testes de Carga Recomendados

### 8.1 Ferramenta: k6 ou Artillery

```javascript
// Cenario de teste
export const options = {
  stages: [
    { duration: '5m', target: 10000 },   // Ramp up
    { duration: '10m', target: 50000 },  // Metade da carga
    { duration: '10m', target: 100000 }, // Carga total
    { duration: '5m', target: 0 },       // Ramp down
  ],
  thresholds: {
    http_req_duration: ['p(99)<1000'],
    http_req_failed: ['rate<0.01'],
  },
};
```

### 8.2 Endpoints Prioritarios para Teste

1. `POST /api/v1/auth/login` - Pico de acesso
2. `GET /api/v1/pedagogy/paths` - Alta frequencia
3. `POST /api/v1/pedagogy/contents/:id/video-progress` - Muitas escritas
4. `GET /api/v1/analytics/rankings/students` - Query pesada

---

## 9. Plano de Contingencia

### 9.1 Auto-scaling
- Adicionar backend #4 e #5 se CPU > 80%
- Adicionar replica PostgreSQL se queries > 500ms

### 9.2 Fallbacks
- Modo degradado: desabilitar rankings em tempo real
- Cache extendido: aumentar TTL em periodos de pico
- Rate limit agressivo: reduzir para 50 req/min se necessario

---

## 10. Custo Estimado (Cloud)

### AWS/Azure/GCP (estimativa mensal)

| Recurso | Especificacao | Custo Estimado |
|---------|---------------|----------------|
| Load Balancer | Application LB | $50 |
| EC2/Compute (x3) | c5.xlarge | $450 |
| RDS PostgreSQL | r5.2xlarge | $800 |
| ElastiCache Redis | r5.large | $200 |
| S3/Storage | 1TB | $30 |
| CloudFront CDN | 10TB transfer | $100 |
| Monitoramento | CloudWatch | $50 |
| **TOTAL** | | **~$1,680/mes** |

---

## 11. Conclusao

A arquitetura ONEE 2026 **ESTA PREPARADA** para suportar 100.000 usuarios concorrentes com as seguintes condicoes:

1. **Implementar** docker-compose.prod.yml em producao
2. **Configurar** variaveis de ambiente conforme documentado
3. **Usar** CDN para cache de assets e APIs estaticas
4. **Monitorar** metricas criticas constantemente
5. **Testar** carga antes do evento principal

### Proximos Passos
- [ ] Deploy em ambiente de staging
- [ ] Executar testes de carga com k6
- [ ] Configurar alertas no Grafana
- [ ] Documentar runbook de operacoes

---

*Relatorio gerado em: Fevereiro 2026*
*Versao: 1.0*
