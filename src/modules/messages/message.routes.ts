import { Router } from 'express';
import { asyncHandler } from '../../shared/utils/async-handler';
import { validate } from '../../middleware/validate.middleware';
import * as messageController from './message.controller';
import {
  chatIdParamsSchema,
  getMessagesQuerySchema,
  sendMessageBodySchema,
} from './message.validation';

export const messageRoutes = Router();

messageRoutes.post(
  '/:chatId/message/send',
  validate({ params: chatIdParamsSchema, body: sendMessageBodySchema }),
  asyncHandler(messageController.sendMessage),
);

messageRoutes.get(
  '/:chatId/messages',
  validate({ params: chatIdParamsSchema, query: getMessagesQuerySchema }),
  asyncHandler(messageController.getMessages),
);
