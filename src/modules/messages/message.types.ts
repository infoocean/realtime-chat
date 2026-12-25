export interface SendMessageInput {
  senderId: string;
  text: string;
}

export interface GetMessagesQuery {
  userId: string;
  limit: number;
  cursor?: string;
}

export interface MessageResponse {
  messageId: string;
  chatId: string;
  senderId: string;
  text: string;
  createdAt: string | null;
  updatedAt: string | null;
  isEdited: boolean;
  isDeleted: boolean;
}

export interface MessageListResult {
  messages: MessageResponse[];
  nextCursor: string | null;
  hasMore: boolean;
}

export interface StoredMessage {
  id: string;
  senderId: string;
  text: string;
  createdAt: Date | null;
  updatedAt: Date | null;
  isEdited: boolean;
  isDeleted: boolean;
}

export interface MessagesPageCursor {
  createdAtMs: number;
  messageId: string;
}
