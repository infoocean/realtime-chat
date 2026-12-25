import { z } from 'zod';

export const createChatBodySchema = z.object({
  userAId: z.string().uuid('userAId must be a valid UUID'),
  userBId: z.string().uuid('userBId must be a valid UUID'),
});

export const chatIdParamsSchema = z.object({
  chatId: z.string().uuid('chatId must be a valid UUID'),
});
