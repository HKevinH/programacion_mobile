import { Observable } from 'rxjs';
import { Message } from '../entities/message.entity';

export interface ActiveChatItem {
    friendId: string;
    friendName?: string;
    friendPhotoUrl?: string | null;
    lastMessage: Message;
    unreadCount: number;
}

export abstract class MessageRepository {
    abstract getMessagesWithFriend(friendId: string): Observable<Message[]>;
    abstract sendMessage(friendId: string, content: string): Observable<Message>;
    abstract getActiveChats(): Observable<ActiveChatItem[]>;
}
