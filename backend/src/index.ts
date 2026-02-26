import Fastify from 'fastify';
import cors from '@fastify/cors';
import helmet from '@fastify/helmet';
import cookie from '@fastify/cookie';
import jwt from '@fastify/jwt';
import rateLimit from '@fastify/rate-limit';
import swagger from '@fastify/swagger';
import swaggerUi from '@fastify/swagger-ui';

import { env, isDev } from './config/env.js';
import { checkConnection as checkDbConnection } from './config/database.js';
import { checkConnection as checkRedisConnection } from './config/redis.js';
import { errorHandler } from './middleware/errorHandler.js';
import { authRoutes } from './modules/auth/auth.routes.js';
import { enrollmentRoutes } from './modules/enrollment/enrollment.routes.js';
import { assessmentRoutes } from './modules/assessment/assessment.routes.js';
import { pedagogyRoutes } from './modules/pedagogy/pedagogy.routes.js';
import { analyticsRoutes } from './modules/analytics/analytics.routes.js';
import { startSubmissionWorker } from './modules/assessment/assessment.service.js';
import { startSchedulerWorker, setupScheduledJobs, runAllJobsNow } from './jobs/scheduler.js';
import { startEventWorker } from './jobs/eventWorker.js';

const app = Fastify({
  logger: {
    level: isDev ? 'info' : 'warn',
    transport: isDev
      ? {
          target: 'pino-pretty',
          options: { colorize: true },
        }
      : undefined,
  },
  trustProxy: true,
});

// Plugins
await app.register(cors, {
  origin: isDev ? true : ['https://onee.iabradee.org.br'],
  credentials: true,
});

await app.register(helmet, {
  contentSecurityPolicy: isDev ? false : undefined,
});

await app.register(cookie, {
  secret: env.JWT_SECRET,
  parseOptions: {},
});

await app.register(jwt, {
  secret: env.JWT_SECRET,
  cookie: {
    cookieName: 'access_token',
    signed: false,
  },
});

await app.register(rateLimit, {
  max: env.RATE_LIMIT_MAX_REQUESTS,
  timeWindow: env.RATE_LIMIT_WINDOW_MS,
  skipOnError: true,
  keyGenerator: (request) => {
    return request.headers['x-forwarded-for'] as string || request.ip;
  },
});

// Swagger documentation
if (isDev) {
  await app.register(swagger, {
    openapi: {
      info: {
        title: 'ONEE 2026 API',
        description: 'API da Olimpiada Nacional de Eficiencia Energetica',
        version: '1.0.0',
      },
      servers: [{ url: `http://localhost:${env.API_PORT}` }],
      tags: [
        { name: 'Auth', description: 'Authentication endpoints' },
        { name: 'Enrollment', description: 'Enrollment management' },
        { name: 'Assessment', description: 'Exams and evaluations' },
        { name: 'Pedagogy', description: 'Learning content and progress' },
        { name: 'Analytics', description: 'Dashboard and metrics' },
      ],
    },
  });

  await app.register(swaggerUi, {
    routePrefix: '/docs',
    uiConfig: {
      docExpansion: 'list',
      deepLinking: false,
    },
  });
}

// Error handler
app.setErrorHandler(errorHandler);

// Health check
app.get('/health', async () => {
  const dbHealthy = await checkDbConnection();
  const redisHealthy = await checkRedisConnection();

  return {
    status: dbHealthy && redisHealthy ? 'healthy' : 'degraded',
    timestamp: new Date().toISOString(),
    services: {
      database: dbHealthy ? 'up' : 'down',
      redis: redisHealthy ? 'up' : 'down',
    },
  };
});

// Metrics endpoint for Prometheus
app.get('/metrics', async () => {
  // TODO: Implement Prometheus metrics
  return 'ok';
});

// API routes
await app.register(authRoutes, { prefix: '/api/v1/auth' });
await app.register(enrollmentRoutes, { prefix: '/api/v1/enrollment' });
await app.register(assessmentRoutes, { prefix: '/api/v1/assessment' });
await app.register(pedagogyRoutes, { prefix: '/api/v1/pedagogy' });
await app.register(analyticsRoutes, { prefix: '/api/v1/analytics' });

// Start background workers
const submissionWorker = startSubmissionWorker();
const schedulerWorker = startSchedulerWorker();
const eventWorker = startEventWorker();

// Setup scheduled jobs
await setupScheduledJobs();

// Run all aggregation jobs on startup to populate analytics tables
console.log('[Scheduler] Running initial aggregation jobs...');
await runAllJobsNow();

// Graceful shutdown
const signals: NodeJS.Signals[] = ['SIGINT', 'SIGTERM'];

for (const signal of signals) {
  process.on(signal, async () => {
    console.log(`\nReceived ${signal}, shutting down gracefully...`);

    await submissionWorker.close();
    await schedulerWorker.close();
    await eventWorker.close();
    await app.close();

    process.exit(0);
  });
}

// Start server
const start = async () => {
  try {
    // Check connections
    const dbHealthy = await checkDbConnection();
    if (!dbHealthy) {
      console.error('Failed to connect to database');
      process.exit(1);
    }

    const redisHealthy = await checkRedisConnection();
    if (!redisHealthy) {
      console.error('Failed to connect to Redis');
      process.exit(1);
    }

    await app.listen({
      port: env.API_PORT,
      host: env.API_HOST,
    });

    console.log(`
╔══════════════════════════════════════════════════════════════════╗
║                                                                  ║
║   🏆 ONEE 2026 API                                               ║
║   Olimpiada Nacional de Eficiencia Energetica                    ║
║                                                                  ║
║   Server running at http://${env.API_HOST}:${env.API_PORT}                    ║
${isDev ? '║   Swagger docs at http://localhost:' + env.API_PORT + '/docs                  ║\n' : ''}║                                                                  ║
║   Database: Connected ✓                                          ║
║   Redis: Connected ✓                                             ║
║   Workers:                                                       ║
║     - Submission Worker: Running ✓                               ║
║     - Scheduler Worker: Running ✓                                ║
║     - Event Worker: Running ✓                                    ║
║                                                                  ║
╚══════════════════════════════════════════════════════════════════╝
    `);
  } catch (err) {
    console.error('Failed to start server:', err);
    process.exit(1);
  }
};

start();
