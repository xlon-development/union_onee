import Redis from 'ioredis';
import { env, isProd } from './env.js';

// Redis configuration optimized for high concurrency (100k+ users)
const redisConfig = {
  host: env.REDIS_HOST,
  port: env.REDIS_PORT,
  password: env.REDIS_PASSWORD,
  // Connection pool settings
  maxRetriesPerRequest: 3,
  retryStrategy: (times: number) => {
    if (times > 5) {
      console.error('Redis connection failed after 5 retries');
      return null;
    }
    return Math.min(times * 200, 2000);
  },
  // Performance optimizations
  enableReadyCheck: true,
  enableOfflineQueue: true,
  connectTimeout: 10000,
  disconnectTimeout: 2000,
  commandTimeout: 5000,
  // Keep-alive
  keepAlive: 30000,
  // Connection naming for debugging
  connectionName: `onee-api-${process.pid}`,
  // Lazy connect for faster startup
  lazyConnect: false,
};

export const redis = new Redis(redisConfig);

// Subscriber instance for pub/sub (separate connection)
export const redisSub = new Redis(redisConfig);

// Publisher instance for pub/sub (separate connection)
export const redisPub = new Redis(redisConfig);

redis.on('connect', () => {
  console.log('Connected to Redis');
});

redis.on('error', (err) => {
  console.error('Redis error:', err);
});

// Session helpers
export const sessionStore = {
  async set(sessionId: string, data: object, ttlSeconds = 86400): Promise<void> {
    await redis.setex(`session:${sessionId}`, ttlSeconds, JSON.stringify(data));
  },

  async get<T>(sessionId: string): Promise<T | null> {
    const data = await redis.get(`session:${sessionId}`);
    return data ? JSON.parse(data) : null;
  },

  async delete(sessionId: string): Promise<void> {
    await redis.del(`session:${sessionId}`);
  },

  async refresh(sessionId: string, ttlSeconds = 86400): Promise<void> {
    await redis.expire(`session:${sessionId}`, ttlSeconds);
  },
};

// Cache helpers
export const cache = {
  async get<T>(key: string): Promise<T | null> {
    const data = await redis.get(`cache:${key}`);
    return data ? JSON.parse(data) : null;
  },

  async set(key: string, data: unknown, ttlSeconds = 3600): Promise<void> {
    await redis.setex(`cache:${key}`, ttlSeconds, JSON.stringify(data));
  },

  async delete(key: string): Promise<void> {
    await redis.del(`cache:${key}`);
  },

  async deletePattern(pattern: string): Promise<void> {
    const keys = await redis.keys(`cache:${pattern}`);
    if (keys.length > 0) {
      await redis.del(...keys);
    }
  },
};

// Rate limiting
export const rateLimit = {
  async check(key: string, limit: number, windowSeconds: number): Promise<boolean> {
    const current = await redis.incr(`ratelimit:${key}`);
    if (current === 1) {
      await redis.expire(`ratelimit:${key}`, windowSeconds);
    }
    return current <= limit;
  },

  async remaining(key: string, limit: number): Promise<number> {
    const current = await redis.get(`ratelimit:${key}`);
    return Math.max(0, limit - (parseInt(current || '0', 10)));
  },
};

// Exam locks
export const examLock = {
  async acquire(examId: string, studentId: string, ttlSeconds = 300): Promise<boolean> {
    const key = `lock:exam:${examId}:${studentId}`;
    const result = await redis.set(key, '1', 'EX', ttlSeconds, 'NX');
    return result === 'OK';
  },

  async release(examId: string, studentId: string): Promise<void> {
    await redis.del(`lock:exam:${examId}:${studentId}`);
  },

  async extend(examId: string, studentId: string, ttlSeconds = 300): Promise<void> {
    await redis.expire(`lock:exam:${examId}:${studentId}`, ttlSeconds);
  },
};

// Real-time counters
export const counters = {
  async incrementConcurrent(date: string, userId: string): Promise<number> {
    await redis.pfadd(`concurrent:${date}`, userId);
    return redis.pfcount(`concurrent:${date}`);
  },

  async getConcurrent(date: string): Promise<number> {
    return redis.pfcount(`concurrent:${date}`);
  },
};

export async function checkConnection(): Promise<boolean> {
  try {
    await redis.ping();
    return true;
  } catch {
    return false;
  }
}
