import type { Request, Response } from 'express';
import { sendSuccess } from '../../shared/utils/api-response';
import * as chatService from './chat.service';
import type { CreateChatInput } from './chat.types';

export async function createChat(req: Request, res: Response): Promise<void> {
  const input = req.body as CreateChatInput;
  const result = await chatService.createOrGetDirectChat(input);

  sendSuccess(res, {
    statusCode: result.created ? 201 : 200,
    message: result.created
      ? 'Chat created successfully'
      : 'Chat retrieved successfully',
    data: { chatId: result.chatId },
  });
}
