import type { FastifyReply } from 'fastify';
import type { ApiResponse, PaginatedResponse } from '../types/index.js';

export function success<T>(reply: FastifyReply, data: T, message?: string, status = 200) {
  const response: ApiResponse<T> = {
    success: true,
    data,
    message,
  };
  return reply.status(status).send(response);
}

export function created<T>(reply: FastifyReply, data: T, message = 'Created successfully') {
  return success(reply, data, message, 201);
}

export function paginated<T>(
  reply: FastifyReply,
  data: T[],
  page: number,
  limit: number,
  total: number
) {
  const response: PaginatedResponse<T> = {
    success: true,
    data,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
  return reply.status(200).send(response);
}

export function error(
  reply: FastifyReply,
  message: string,
  status = 400,
  details?: unknown
) {
  const response: ApiResponse = {
    success: false,
    error: message,
    ...(details && { data: details }),
  };
  return reply.status(status).send(response);
}

export function notFound(reply: FastifyReply, message = 'Resource not found') {
  return error(reply, message, 404);
}

export function unauthorized(reply: FastifyReply, message = 'Unauthorized') {
  return error(reply, message, 401);
}

export function forbidden(reply: FastifyReply, message = 'Forbidden') {
  return error(reply, message, 403);
}

export function validationError(reply: FastifyReply, errors: unknown) {
  return error(reply, 'Validation failed', 422, errors);
}

export function serverError(reply: FastifyReply, message = 'Internal server error') {
  return error(reply, message, 500);
}
