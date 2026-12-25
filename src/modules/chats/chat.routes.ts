import { Router } from 'express';
import { asyncHandler } from '../../shared/utils/async-handler';
import { validate } from '../../middleware/validate.middleware';
import * as chatController from './chat.controller';
import { createChatBodySchema } from './chat.validation';

export const chatRoutes = Router();

chatRoutes.post(
  '/create',
  validate({ body: createChatBodySchema }),
  asyncHandler(chatController.createChat),
);
