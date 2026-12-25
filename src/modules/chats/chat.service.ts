import { Prisma, type Chat } from '@prisma/client';
import {
  BadRequestError,
  ConflictError,
  ForbiddenError,
  NotFoundError,
} from '../../shared/errors/AppError';
import { assertUserExists } from '../users/user.service';
import * as chatRepository from './chat.repository';
import type { CreateChatInput, CreateChatResult } from './chat.types';

export async function assertChatExists(chatId: string): Promise<Chat> {
  const chat = await chatRepository.findChatById(chatId);
  if (!chat) {
    throw new NotFoundError('Chat not found');
  }
  return chat;
}

export async function assertChatMembership(
  chatId: string,
  userId: string,
): Promise<void> {
  const isMember = await chatRepository.isChatMember(chatId, userId);
  if (!isMember) {
    throw new ForbiddenError('User is not a member of this chat');
  }
}

export async function createOrGetDirectChat(
  input: CreateChatInput,
): Promise<CreateChatResult> {
  if (input.userAId === input.userBId) {
    throw new BadRequestError('A direct chat cannot be created with yourself');
  }

  await assertUserExists(input.userAId);
  await assertUserExists(input.userBId);

  const directPairKey = chatRepository.buildDirectPairKey(
    input.userAId,
    input.userBId,
  );

  const existingChat =
    await chatRepository.findDirectChatByPairKey(directPairKey);
  if (existingChat) {
    return { chatId: existingChat.id, created: false };
  }

  try {
    const chat = await chatRepository.createDirectChatWithMembers(
      directPairKey,
      [input.userAId, input.userBId],
    );
    return { chatId: chat.id, created: true };
  } catch (error) {
    // A concurrent request may have created the same direct chat first.
    // The unique constraint on directPairKey makes this safe: return the
    // chat that won the race instead of surfacing a duplicate error.
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === 'P2002'
    ) {
      const racedChat =
        await chatRepository.findDirectChatByPairKey(directPairKey);
      if (racedChat) {
        return { chatId: racedChat.id, created: false };
      }
      throw new ConflictError('A direct chat already exists for these users');
    }
    throw error;
  }
}
