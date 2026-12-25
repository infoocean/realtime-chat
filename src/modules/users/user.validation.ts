import { z } from 'zod';
import {
  DEFAULT_CHAT_LIST_LIMIT,
  DEFAULT_CHAT_LIST_PAGE,
  MAX_CHAT_LIST_LIMIT,
} from '../../shared/constants/app.constants';

export const userChatsParamsSchema = z.object({
  userId: z.string().uuid('userId must be a valid UUID'),
});

export const userChatsQuerySchema = z.object({
  page: z.coerce
    .number()
    .int('page must be an integer')
    .min(1, 'page must be at least 1')
    .default(DEFAULT_CHAT_LIST_PAGE),
  limit: z.coerce
    .number()
    .int('limit must be an integer')
    .min(1, 'limit must be at least 1')
    .max(MAX_CHAT_LIST_LIMIT, `limit must not exceed ${MAX_CHAT_LIST_LIMIT}`)
    .default(DEFAULT_CHAT_LIST_LIMIT),
});
