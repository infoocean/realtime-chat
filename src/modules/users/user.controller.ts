import type { Request, Response } from 'express';
import { sendSuccess } from '../../shared/utils/api-response';
import * as userService from './user.service';
import type { ListUserChatsQuery } from './user.types';

export async function listUserChats(req: Request, res: Response): Promise<void> {
  const { userId } = req.params as { userId: string };
  const query = req.query as unknown as ListUserChatsQuery;

  const chats = await userService.listUserChats(userId, query.page, query.limit);

  sendSuccess(res, {
    message: 'User chats retrieved successfully',
    data: chats,
  });
}
