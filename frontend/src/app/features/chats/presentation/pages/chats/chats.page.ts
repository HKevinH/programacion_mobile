import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ChatState } from '../../state/chat.state';
import { Message } from '../../../domain/entities/message.entity';

@Component({
    selector: 'app-chats',
    templateUrl: './chats.page.html',
    styleUrls: ['./chats.page.scss'],
    standalone: false,
})
export class ChatsPage implements OnInit {
    friendId: string | null = null;
    friendName: string = '';
    messages: Message[] = [];
    messageText = '';

    constructor(
        private readonly route: ActivatedRoute,
        private readonly chatState: ChatState
    ) {}

    ngOnInit(): void {
        this.route.queryParams.subscribe(params => {
            this.friendId = params['friendId'] || null;
            this.friendName = params['friendName'] || '';
            if (this.friendId) {
                this.chatState.loadMessages(this.friendId);
                this.chatState.messages$.subscribe(msgs => this.messages = msgs);
            }
        });
    }

    sendMessage() {
        if (this.friendId && this.messageText.trim()) {
            this.chatState.sendMessage(this.friendId, this.messageText.trim());
            this.messageText = '';
        }
    }

    goBackToChats(): void {
        window.location.href = '/chats'; // Regresa al listado de chats
    }
}
