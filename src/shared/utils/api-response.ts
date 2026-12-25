import type { Response } from 'express';
import type { ApiSuccessResponse } from '../types/api.types';

interface SendSuccessOptions<TData> {
  statusCode?: number;
  message: string;
  data?: TData;
}

export function sendSuccess<TData>(res: Response, options: SendSuccessOptions<TData>): void {
  const { statusCode = 200, message, data } = options;
  const body: ApiSuccessResponse<TData | undefined> = {
    success: true,
    message,
    data,
  };
  res.status(statusCode).json(body);
}
