import type { FastifyError, FastifyRequest, FastifyReply } from 'fastify';
import { ZodError } from 'zod';
import { env } from '../config/env.js';

export function errorHandler(
  error: FastifyError,
  request: FastifyRequest,
  reply: FastifyReply
) {
  request.log.error(error);

  // Zod validation errors
  if (error instanceof ZodError) {
    return reply.status(422).send({
      success: false,
      error: 'Validation failed',
      data: error.errors.map((e) => ({
        field: e.path.join('.'),
        message: e.message,
      })),
    });
  }

  // JWT errors
  if (error.code === 'FST_JWT_NO_AUTHORIZATION_IN_HEADER') {
    return reply.status(401).send({
      success: false,
      error: 'No authorization token provided',
    });
  }

  if (error.code === 'FST_JWT_AUTHORIZATION_TOKEN_INVALID') {
    return reply.status(401).send({
      success: false,
      error: 'Invalid authorization token',
    });
  }

  if (error.code === 'FST_JWT_AUTHORIZATION_TOKEN_EXPIRED') {
    return reply.status(401).send({
      success: false,
      error: 'Token expired',
    });
  }

  // Rate limit errors
  if (error.statusCode === 429) {
    return reply.status(429).send({
      success: false,
      error: 'Too many requests. Please try again later.',
    });
  }

  // Database errors
  if (error.message?.includes('duplicate key')) {
    return reply.status(409).send({
      success: false,
      error: 'Resource already exists',
    });
  }

  if (error.message?.includes('foreign key')) {
    return reply.status(400).send({
      success: false,
      error: 'Invalid reference to related resource',
    });
  }

  // Default error response
  const statusCode = error.statusCode || 500;
  const message = statusCode === 500 && env.NODE_ENV === 'production'
    ? 'Internal server error'
    : error.message;

  return reply.status(statusCode).send({
    success: false,
    error: message,
    ...(env.NODE_ENV === 'development' && { stack: error.stack }),
  });
}
