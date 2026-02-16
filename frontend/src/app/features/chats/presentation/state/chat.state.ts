import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { Message } from '../../domain/entities/message.entity';
import { SocketService } from 'src/app/core/services/socket.service';
import { MessageRepository } from '../../domain/repositories/message.repository';

@Injectable({ providedIn: 'root' })
export class ChatState {
    private messagesSubject = new BehaviorSubject<Message[]>([]);
    messages$ = this.messagesSubject.asObservable();
    private currentFriendId: string | null = null;

    constructor(
        private readonly messageRepo: MessageRepository,
        private readonly socketService: SocketService
    ) {
        this.socketService.connect();
        this.socketService.on<Message>('message:received').subscribe(msg => {
            if (this.currentFriendId && (msg.senderId === this.currentFriendId || msg.receiverId === this.currentFriendId)) {
                this.messagesSubject.next([...this.messagesSubject.value, msg]);
            }
        });
    }

    loadMessages(friendId: string) {
        this.currentFriendId = friendId;
        this.messageRepo.getMessagesWithFriend(friendId).subscribe(messages => {
            this.messagesSubject.next(messages);
        });
    }

    sendMessage(friendId: string, content: string) {
        this.messageRepo.sendMessage(friendId, content).subscribe(msg => {
            this.messagesSubject.next([...this.messagesSubject.value, msg]);
            this.socketService.emit('message:send', msg);
        });
    }
}
