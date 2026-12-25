import { Router } from 'express';
import { asyncHandler } from '../../shared/utils/async-handler';
import { validate } from '../../middleware/validate.middleware';
import * as readReceiptController from './read-receipt.controller';
import {
  chatIdParamsSchema,
  markMessageReadBodySchema,
  markMessageReadParamsSchema,
  updateLastSeenBodySchema,
} from './read-receipt.validation';

export const readReceiptRoutes = Router();

readReceiptRoutes.post(
  '/:chatId/message/:messageId/read',
  validate({
    params: markMessageReadParamsSchema,
    body: markMessageReadBodySchema,
  }),
  asyncHandler(readReceiptController.markMessageAsRead),
);

readReceiptRoutes.post(
  '/:chatId/lastseen',
  validate({
    params: chatIdParamsSchema,
    body: updateLastSeenBodySchema,
  }),
  asyncHandler(readReceiptController.updateLastSeen),
);
