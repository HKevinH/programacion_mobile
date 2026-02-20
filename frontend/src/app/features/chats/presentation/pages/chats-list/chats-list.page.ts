import { Component, OnDestroy, OnInit } from '@angular/core';
import { ChatState } from '../../state/chat.state';
import { Message } from '../../../domain/entities/message.entity';
import { Friend } from 'src/app/features/friends/domain/entities/friend.entity';
import { Router } from '@angular/router';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

interface ActiveChatViewModel {
    friend: Friend;
    lastMessage: Message;
    unreadCount: number;
}

@Component({
    selector: 'app-chats-list',
    templateUrl: './chats-list.page.html',
    styleUrls: ['./chats-list.page.scss'],
    standalone: false,
})
export class ChatsListPage implements OnInit, OnDestroy {
    chats: ActiveChatViewModel[] = [];
    searchTerm = '';
    private readonly destroy$ = new Subject<void>();

    constructor(
        private readonly chatState: ChatState,
        private readonly router: Router
    ) { }

    ngOnInit(): void {
        this.chatState.loadConversations();
        this.chatState.conversations$
            .pipe(takeUntil(this.destroy$))
            .subscribe(chats => {
                this.chats = chats.map(chat => ({
                    friend: {
                        friendId: chat.friendId,
                        friendName: chat.friendName || 'Contacto',
                        requestId: '',
                        friendEmail: '',
                        friendPhotoUrl: chat.friendPhotoUrl || '',
                        isOnline: false,
                        friendshipDate: new Date(),
                    },
                    lastMessage: chat.lastMessage,
                    unreadCount: chat.unreadCount
                }));
            });
    }

    ionViewWillEnter(): void {
        this.chatState.loadConversations();
    }

    openChat(chat: ActiveChatViewModel): void {
        this.router.navigate(['/home/chats/chat'], {
            queryParams: {
                friendId: chat.friend.friendId,
                friendName: chat.friend.friendName,
            },
        });
    }

    onSearchChange(event: any): void {
        this.searchTerm = (event?.detail?.value || '').toLowerCase().trim();
    }

    get displayedChats(): ActiveChatViewModel[] {
        if (!this.searchTerm) return this.chats;
        return this.chats.filter((chat) => {
            const friendName = chat.friend.friendName.toLowerCase();
            const content = chat.lastMessage.content.toLowerCase();
            return friendName.includes(this.searchTerm) || content.includes(this.searchTerm);
        });
    }

    goToFriends(): void {
        this.router.navigateByUrl('/home/friends');
    }

    getCurrentUserId(): string {
        return this.chatState.getCurrentUserId() ?? '';
    }

    isOwnLastMessage(chat: ActiveChatViewModel): boolean {
        return chat.lastMessage.senderId === this.getCurrentUserId();
    }

    getLastMessageCheckIcon(chat: ActiveChatViewModel): string {
        return chat.lastMessage.read ? 'checkmark-done-outline' : 'checkmark-outline';
    }

    getLastMessageCheckColor(chat: ActiveChatViewModel): string {
        return chat.lastMessage.read ? 'primary' : 'medium';
    }

    ngOnDestroy(): void {
        this.destroy$.next();
        this.destroy$.complete();
    }
}
