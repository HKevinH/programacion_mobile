import { Observable } from 'rxjs';
import { Message } from '../entities/message.entity';

export abstract class MessageRepository {
    abstract getMessagesWithFriend(friendId: string): Observable<Message[]>;
    abstract sendMessage(friendId: string, content: string): Observable<Message>;
    abstract getActiveChats(): Observable<{ friendId: string; lastMessage: Message; unreadCount: number }[]>;
}
