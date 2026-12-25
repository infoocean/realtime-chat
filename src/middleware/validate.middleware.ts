import type { NextFunction, Request, Response } from 'express';
import { ZodError, type ZodTypeAny } from 'zod';
import { BadRequestError } from '../shared/errors/AppError';

interface ValidationSchemas {
  body?: ZodTypeAny;
  params?: ZodTypeAny;
  query?: ZodTypeAny;
}

function formatZodError(error: ZodError): string {
  const details = error.issues
    .map((issue) => {
      const path = issue.path.join('.');
      return path.length > 0 ? `${path}: ${issue.message}` : issue.message;
    })
    .join('; ');
  return `Invalid request: ${details}`;
}

export function validate(schemas: ValidationSchemas) {
  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      if (schemas.body) {
        req.body = schemas.body.parse(req.body ?? {}) as unknown;
      }

      if (schemas.params) {
        req.params = schemas.params.parse(req.params) as Request['params'];
      }

      if (schemas.query) {
        const parsedQuery = schemas.query.parse(req.query) as unknown;
        try {
          (req as unknown as { query: unknown }).query = parsedQuery;
        } catch {
          Object.assign(req.query as Record<string, unknown>, parsedQuery as Record<string, unknown>);
        }
      }

      next();
    } catch (error) {
      if (error instanceof ZodError) {
        next(new BadRequestError(formatZodError(error)));
        return;
      }
      next(error);
    }
  };
}
