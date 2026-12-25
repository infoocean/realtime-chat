import { z } from 'zod';
import {
  DEFAULT_MESSAGES_LIMIT,
  MAX_MESSAGES_LIMIT,
  MESSAGE_TEXT_MAX_LENGTH,
} from '../../shared/constants/app.constants';
import { chatIdParamsSchema } from '../chats/chat.validation';

export { chatIdParamsSchema };

export const sendMessageBodySchema = z.object({
  senderId: z.string().uuid('senderId must be a valid UUID'),
  text: z
    .string()
    .trim()
    .min(1, 'Message text must not be empty')
    .max(
      MESSAGE_TEXT_MAX_LENGTH,
      `Message text must not exceed ${MESSAGE_TEXT_MAX_LENGTH} characters`,
    ),
});

export const getMessagesQuerySchema = z.object({
  userId: z.string().uuid('userId must be a valid UUID'),
  limit: z.coerce
    .number()
    .int('limit must be an integer')
    .min(1, 'limit must be at least 1')
    .max(MAX_MESSAGES_LIMIT, `limit must not exceed ${MAX_MESSAGES_LIMIT}`)
    .default(DEFAULT_MESSAGES_LIMIT),
  cursor: z.string().min(1, 'cursor must not be empty').optional(),
});
