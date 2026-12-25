import type { Chat, User } from '@prisma/client';
import { prisma } from '../../config/database';

type ChatWithMembers = Chat & {
  members: Array<{ userId: string }>;
};

export async function findUserById(userId: string): Promise<User | null> {
  return prisma.user.findUnique({ where: { id: userId } });
}

export async function findUserChats(
  userId: string,
  page: number,
  limit: number,
): Promise<ChatWithMembers[]> {
  return prisma.chat.findMany({
    where: {
      members: {
        some: { userId },
      },
    },
    include: {
      members: {
        select: { userId: true },
      },
    },
    orderBy: { updatedAt: 'desc' },
    skip: (page - 1) * limit,
    take: limit,
  });
}
