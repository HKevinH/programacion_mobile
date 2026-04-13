export interface ActiveChatDTO {
  chatId: string;
  friendId: string;
  friendName: string;
  friendPhotoUrl: string | null;
  lastMessage: {
    id: string;
    senderId: string;
    receiverId: string;
    content: string;
    createdAt: string;
    read: boolean;
    delivered?: boolean;
  } | null;
  unreadCount: number;
}
