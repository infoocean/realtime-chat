import type { Request, Response } from 'express';
import type { ApiErrorResponse } from '../shared/types/api.types';

export function notFoundHandler(req: Request, res: Response): void {
  const body: ApiErrorResponse = {
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  };
  res.status(404).json(body);
}
