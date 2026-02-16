import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Message } from '../../domain/entities/message.entity';
import { map } from 'rxjs/operators';
import { ApiService } from 'src/app/core';
import { MessageRepository } from '../../domain/repositories/message.repository';

@Injectable({ providedIn: 'root' })
export class HttpMessageRepository implements MessageRepository {
    private readonly apiUrl = '/messages';

    constructor(private readonly http: ApiService) { }

    getMessagesWithFriend(friendId: string): Observable<Message[]> {
        return this.http.get<any>(`${this.apiUrl}/${friendId}`).pipe(
            map(res => res.data?.messages ?? [])
        );
    }

    getActiveChats(): Observable<{ friendId: string; lastMessage: Message; unreadCount: number }[]> {
        return this.http.get<any>(`${this.apiUrl}/active`).pipe(
            map(res => res.data?.chats ?? [])
        );
    }

    sendMessage(friendId: string, content: string): Observable<Message> {
        return this.http.post<any>(this.apiUrl, { receiverId: friendId, content }).pipe(
            map(res => res.data)
        );
    }
}
