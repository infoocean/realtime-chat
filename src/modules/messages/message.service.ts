import {
  assertChatExists,
  assertChatMembership,
} from '../chats/chat.service';
import * as chatRepository from '../chats/chat.repository';
import { logger } from '../../shared/utils/logger';
import * as messageRepository from './message.repository';
import type {
  GetMessagesQuery,
  MessageListResult,
  MessageResponse,
  SendMessageInput,
  StoredMessage,
} from './message.types';

function toMessageResponse(
  chatId: string,
  message: StoredMessage,
): MessageResponse {
  return {
    messageId: message.id,
    chatId,
    senderId: message.senderId,
    text: message.text,
    createdAt: message.createdAt ? message.createdAt.toISOString() : null,
    updatedAt: message.updatedAt ? message.updatedAt.toISOString() : null,
    isEdited: message.isEdited,
    isDeleted: message.isDeleted,
  };
}

export async function sendMessage(
  chatId: string,
  input: SendMessageInput,
): Promise<MessageResponse> {
  await assertChatExists(chatId);
  await assertChatMembership(chatId, input.senderId);

  const storedMessage = await messageRepository.createMessage(
    chatId,
    input.senderId,
    input.text,
  );

  try {
    await chatRepository.touchChatUpdatedAt(chatId);
  } catch (error) {
    logger.warn('Failed to update chat updatedAt after sending a message', {
      chatId,
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }

  return toMessageResponse(chatId, storedMessage);
}

export async function getMessages(
  chatId: string,
  query: GetMessagesQuery,
): Promise<MessageListResult> {
  await assertChatExists(chatId);
  await assertChatMembership(chatId, query.userId);

  const cursor = query.cursor
    ? messageRepository.decodeCursor(query.cursor)
    : null;

  const page = await messageRepository.listMessages(
    chatId,
    query.limit,
    cursor,
  );

  return {
    messages: page.messages.map((message) =>
      toMessageResponse(chatId, message),
    ),
    nextCursor: page.nextCursor,
    hasMore: page.hasMore,
  };
}
