export interface MessageModel {
  id: number;
  text: string;
  source: string;
  userId: string;
  telegramId: string | null;
  replyToMessageId?: number;
  createdAt: string;
  processed: boolean;
}

export type NewMessageModel = Omit<MessageModel, 'id'>;
