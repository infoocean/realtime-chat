import {
  ForbiddenError,
  NotFoundError,
} from '../../shared/errors/AppError';
import {
  assertChatExists,
  assertChatMembership,
} from '../chats/chat.service';
import { findMessageById } from '../messages/message.repository';
import { assertUserExists } from '../users/user.service';
import * as readReceiptRepository from './read-receipt.repository';
import type {
  MarkMessageReadInput,
  UpdateLastSeenInput,
} from './read-receipt.types';

export async function markMessageAsRead(
  chatId: string,
  messageId: string,
  input: MarkMessageReadInput,
): Promise<void> {
  await assertUserExists(input.userId);
  await assertChatExists(chatId);
  await assertChatMembership(chatId, input.userId);

  const message = await findMessageById(chatId, messageId);
  if (!message) {
    throw new NotFoundError('Message not found');
  }

  if (message.senderId === input.userId) {
    throw new ForbiddenError('You cannot mark your own message as read');
  }

  await readReceiptRepository.createReadReceiptIfAbsent(
    chatId,
    messageId,
    input.userId,
  );
}

export async function updateLastSeen(
  chatId: string,
  input: UpdateLastSeenInput,
): Promise<void> {
  await assertUserExists(input.userId);
  await assertChatExists(chatId);
  await assertChatMembership(chatId, input.userId);

  const message = await findMessageById(chatId, input.messageId);
  if (!message) {
    throw new NotFoundError('Message not found in this chat');
  }

  await readReceiptRepository.updateLastSeenIfForward(
    chatId,
    input.userId,
    input.messageId,
    message.createdAt,
  );
}
