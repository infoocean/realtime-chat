import type { User } from '@prisma/client';
import { NotFoundError } from '../../shared/errors/AppError';
import * as userRepository from './user.repository';
import type { UserChatListItem } from './user.types';

export async function assertUserExists(userId: string): Promise<User> {
  const user = await userRepository.findUserById(userId);
  if (!user) {
    throw new NotFoundError('User not found');
  }
  return user;
}

export async function listUserChats(
  userId: string,
  page: number,
  limit: number,
): Promise<UserChatListItem[]> {
  await assertUserExists(userId);

  const chats = await userRepository.findUserChats(userId, page, limit);

  return chats.map((chat) => ({
    chatId: chat.id,
    type: chat.type,
    members: chat.members.map((member) => member.userId),
    createdAt: chat.createdAt.toISOString(),
  }));
}
