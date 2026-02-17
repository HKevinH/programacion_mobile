import { Message } from "../entities/Message";

export interface MessageRepository {
  sendMessage(message: Message): Promise<Message>;
  getMessagesBetweenUsers(userA: string, userB: string): Promise<Message[]>;
  getMessagesForUser(userId: string): Promise<Message[]>;
  markAsRead(messageId: string, userId: string): Promise<void>;
  markConversationAsRead(
    userA: string,
    userB: string,
    userId: string,
  ): Promise<string[]>;
  getActiveChats(userId: string): Promise<any[]>;
}
