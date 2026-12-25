export interface CreateChatInput {
  userAId: string;
  userBId: string;
}

export interface CreateChatResult {
  chatId: string;
  created: boolean;
}
