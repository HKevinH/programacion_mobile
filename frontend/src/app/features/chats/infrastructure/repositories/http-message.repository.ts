import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Message } from '../../domain/entities/message.entity';
import { map } from 'rxjs/operators';
import { ApiService } from 'src/app/core';
import { ActiveChatItem, MessageRepository } from '../../domain/repositories/message.repository';

@Injectable({ providedIn: 'root' })
export class HttpMessageRepository implements MessageRepository {
    private readonly apiUrl = '/messages';

    constructor(private readonly http: ApiService) { }

    getMessagesWithFriend(friendId: string): Observable<Message[]> {
        return this.http.get<any>(`${this.apiUrl}/${friendId}`).pipe(
            map((res) => (res.data?.messages ?? []).map((item: Message) => this.normalizeMessage(item)))
        );
    }

    getActiveChats(): Observable<ActiveChatItem[]> {
        return this.http.get<any>(`${this.apiUrl}/active`).pipe(
            map((res) =>
                (res.data?.chats ?? []).map((chat: ActiveChatItem) => ({
                    ...chat,
                    lastMessage: this.normalizeMessage(chat.lastMessage),
                }))
            )
        );
    }

    sendMessage(friendId: string, content: string): Observable<Message> {
        return this.http.post<any>(this.apiUrl, { receiverId: friendId, content }).pipe(
            map((res) => this.normalizeMessage(res.data as Message))
        );
    }

    private normalizeMessage(message: Message | null | undefined): Message {
        return {
            id: message?.id ?? '',
            senderId: message?.senderId ?? '',
            receiverId: message?.receiverId ?? '',
            content: message?.content ?? '',
            createdAt: message?.createdAt ?? new Date().toISOString(),
            read: !!message?.read,
            delivered: !!message?.delivered,
        };
    }
}
