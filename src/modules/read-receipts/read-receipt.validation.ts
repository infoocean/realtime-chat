import { z } from 'zod';
import { chatIdParamsSchema } from '../chats/chat.validation';

export { chatIdParamsSchema };

export const markMessageReadParamsSchema = z.object({
  chatId: z.string().uuid('chatId must be a valid UUID'),
  messageId: z.string().min(1, 'messageId is required'),
});

export const markMessageReadBodySchema = z.object({
  userId: z.string().uuid('userId must be a valid UUID'),
});

export const updateLastSeenBodySchema = z.object({
  userId: z.string().uuid('userId must be a valid UUID'),
  messageId: z.string().min(1, 'messageId is required'),
});
