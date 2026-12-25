import type { Chat } from '@prisma/client';
import { prisma } from '../../config/database';

export function buildDirectPairKey(userAId: string, userBId: string): string {
  return [userAId, userBId].sort().join(':');
}

export async function findChatById(chatId: string): Promise<Chat | null> {
  return prisma.chat.findUnique({ where: { id: chatId } });
}

export async function findDirectChatByPairKey(
  directPairKey: string,
): Promise<Chat | null> {
  return prisma.chat.findUnique({ where: { directPairKey } });
}

export async function isChatMember(
  chatId: string,
  userId: string,
): Promise<boolean> {
  const membership = await prisma.chatMember.findUnique({
    where: { chatId_userId: { chatId, userId } },
    select: { id: true },
  });
  return membership !== null;
}

export async function createDirectChatWithMembers(
  directPairKey: string,
  memberUserIds: [string, string],
): Promise<Chat> {
  return prisma.$transaction(async (tx) => {
    const chat = await tx.chat.create({
      data: {
        type: 'DIRECT',
        directPairKey,
      },
    });

    await tx.chatMember.createMany({
      data: memberUserIds.map((userId) => ({ chatId: chat.id, userId })),
    });

    return chat;
  });
}

export async function touchChatUpdatedAt(chatId: string): Promise<void> {
  await prisma.chat.update({
    where: { id: chatId },
    data: { updatedAt: new Date() },
  });
}
