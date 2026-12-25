import type { ChatType } from '@prisma/client';

export interface UserChatListItem {
  chatId: string;
  type: ChatType;
  members: string[];
  createdAt: string;
}

export interface ListUserChatsQuery {
  page: number;
  limit: number;
}
