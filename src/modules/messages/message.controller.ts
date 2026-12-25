import type { Request, Response } from 'express';
import { sendSuccess } from '../../shared/utils/api-response';
import * as messageService from './message.service';
import type { GetMessagesQuery, SendMessageInput } from './message.types';

export async function sendMessage(req: Request, res: Response): Promise<void> {
  const { chatId } = req.params as { chatId: string };
  const input = req.body as SendMessageInput;

  const message = await messageService.sendMessage(chatId, input);

  sendSuccess(res, {
    statusCode: 201,
    message: 'Message sent successfully',
    data: {
      messageId: message.messageId,
      chatId: message.chatId,
      senderId: message.senderId,
      text: message.text,
      createdAt: message.createdAt,
    },
  });
}

export async function getMessages(req: Request, res: Response): Promise<void> {
  const { chatId } = req.params as { chatId: string };
  const query = req.query as unknown as GetMessagesQuery;

  const result = await messageService.getMessages(chatId, query);

  sendSuccess(res, {
    message: 'Messages retrieved successfully',
    data: result,
  });
}
