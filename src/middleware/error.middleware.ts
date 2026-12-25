import type { NextFunction, Request, Response } from 'express';
import { Prisma } from '@prisma/client';
import { ZodError } from 'zod';
import { AppError } from '../shared/errors/AppError';
import type { ApiErrorResponse } from '../shared/types/api.types';
import { logger } from '../shared/utils/logger';
import { env } from '../config/env';

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function errorHandler(
  error: unknown,
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  if (res.headersSent) {
    next(error);
    return;
  }

  let statusCode = 500;
  let message = 'Internal server error';

  if (error instanceof AppError) {
    statusCode = error.statusCode;
    message =
      statusCode >= 500 && env.NODE_ENV === 'production'
        ? 'Internal server error'
        : error.message;
  } else if (error instanceof ZodError) {
    statusCode = 400;
    message = `Invalid request: ${error.issues
      .map((issue) => issue.message)
      .join('; ')}`;
  } else if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === 'P2025') {
      statusCode = 404;
      message = 'Resource not found';
    } else if (error.code === 'P2002') {
      statusCode = 409;
      message = 'Resource already exists';
    } else if (error.code === 'P2003') {
      statusCode = 400;
      message = 'Invalid reference to a related resource';
    }
  } else if (error instanceof Prisma.PrismaClientValidationError) {
    statusCode = 400;
    message = 'Invalid request data';
  }

  if (statusCode >= 500) {
    logger.error('Unhandled request error', {
      method: req.method,
      path: req.originalUrl,
      error: error instanceof Error ? error.message : 'Unknown error',
      stack: error instanceof Error ? error.stack : undefined,
    });
  } else {
    logger.warn('Request error', {
      method: req.method,
      path: req.originalUrl,
      statusCode,
      message,
    });
  }

  const body: ApiErrorResponse = { success: false, message };
  res.status(statusCode).json(body);
}
