import { Friend } from 'src/app/features/friends/domain/entities/friend.entity';

export interface Message {
  id: string;
  senderId: string;
  receiverId: string;
  content: string;
  createdAt: string;
  read: boolean;
  delivered?: boolean;
}

export interface Chat {
  friend: Friend;
  messages: Message[];
}
