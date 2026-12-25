import type { Request, Response } from 'express';
import { sendSuccess } from '../../shared/utils/api-response';
import * as readReceiptService from './read-receipt.service';
import type {
  MarkMessageReadInput,
  UpdateLastSeenInput,
} from './read-receipt.types';

export async function markMessageAsRead(
  req: Request,
  res: Response,
): Promise<void> {
  const { chatId, messageId } = req.params as {
    chatId: string;
    messageId: string;
  };
  const input = req.body as MarkMessageReadInput;

  await readReceiptService.markMessageAsRead(chatId, messageId, input);

  sendSuccess(res, { message: 'Message marked as read' });
}

export async function updateLastSeen(
  req: Request,
  res: Response,
): Promise<void> {
  const { chatId } = req.params as { chatId: string };
  const input = req.body as UpdateLastSeenInput;

  await readReceiptService.updateLastSeen(chatId, input);

  sendSuccess(res, { message: 'Last seen updated successfully' });
}
