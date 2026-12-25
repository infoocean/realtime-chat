import { Router } from 'express';
import { asyncHandler } from '../../shared/utils/async-handler';
import { validate } from '../../middleware/validate.middleware';
import * as userController from './user.controller';
import { userChatsParamsSchema, userChatsQuerySchema } from './user.validation';

export const userRoutes = Router();

userRoutes.get(
  '/:userId/chats',
  validate({ params: userChatsParamsSchema, query: userChatsQuerySchema }),
  asyncHandler(userController.listUserChats),
);
