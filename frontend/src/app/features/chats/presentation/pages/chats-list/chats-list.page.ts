import { Component, OnDestroy, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { ChatState } from '../../state/chat.state';
import { Message } from '../../../domain/entities/message.entity';
import { Friend } from 'src/app/features/friends/domain/entities/friend.entity';
import { Router } from '@angular/router';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { environment } from 'src/environments/environment';

interface ActiveChatViewModel {
    friend: Friend;
    lastMessage: Message;
    unreadCount: number;
}

interface GroupChatItem {
    groupId: string;
    groupName: string;
    lastMessage: {
        content: string;
        senderName: string;
        senderId: string;
        createdAt: string | Date;
    };
    lastMessageAt: string | Date | null;
}

interface UnifiedChatItem {
    type: 'private' | 'group';
    id: string;
    name: string;
    photoUrl?: string;
    lastMessageContent: string;
    lastMessageTime: Date;
    lastMessageSender?: string;
    unreadCount: number;
    // private-only fields
    lastMessageRead?: boolean;
    lastMessageSenderId?: string;
    currentUserId?: string;
}

@Component({
    selector: 'app-chats-list',
    templateUrl: './chats-list.page.html',
    styleUrls: ['./chats-list.page.scss'],
    standalone: false,
})
export class ChatsListPage implements OnInit, OnDestroy {
    privateChats: ActiveChatViewModel[] = [];
    groupChats: GroupChatItem[] = [];
    searchTerm = '';
    private readonly destroy$ = new Subject<void>();

    constructor(
        private readonly chatState: ChatState,
        private readonly router: Router,
        private readonly http: HttpClient
    ) { }

    ngOnInit(): void {
        this.chatState.loadConversations();
        this.chatState.conversations$
            .pipe(takeUntil(this.destroy$))
            .subscribe(chats => {
                this.privateChats = chats.map(chat => ({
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
        this.loadGroupChats();
    }

    ionViewWillEnter(): void {
        this.chatState.loadConversations();
        this.loadGroupChats();
    }

    loadGroupChats(): void {
        this.http.get<GroupChatItem[]>(`${environment.apiUrl}/groups/my-chats`)
            .pipe(takeUntil(this.destroy$))
            .subscribe({
                next: (groups) => { this.groupChats = groups; },
                error: () => {}
            });
    }

    get allChats(): UnifiedChatItem[] {
        const currentUserId = this.chatState.getCurrentUserId() ?? '';

        const privates: UnifiedChatItem[] = this.privateChats.map(c => ({
            type: 'private' as const,
            id: c.friend.friendId,
            name: c.friend.friendName,
            photoUrl: c.friend.friendPhotoUrl ?? undefined,
            lastMessageContent: c.lastMessage.content,
            lastMessageTime: new Date(c.lastMessage.createdAt),
            unreadCount: c.unreadCount,
            lastMessageRead: c.lastMessage.read,
            lastMessageSenderId: c.lastMessage.senderId,
            currentUserId,
        }));

        const groups: UnifiedChatItem[] = this.groupChats.map(g => ({
            type: 'group' as const,
            id: g.groupId,
            name: g.groupName,
            lastMessageContent: g.lastMessage.content,
            lastMessageTime: new Date(g.lastMessageAt ?? g.lastMessage.createdAt ?? 0),
            lastMessageSender: g.lastMessage.senderName,
            unreadCount: 0,
        }));

        return [...privates, ...groups]
            .sort((a, b) => b.lastMessageTime.getTime() - a.lastMessageTime.getTime())
            .filter(c => !!c.lastMessageContent);
    }

    get displayedChats(): UnifiedChatItem[] {
        if (!this.searchTerm) return this.allChats;
        return this.allChats.filter(c =>
            c.name.toLowerCase().includes(this.searchTerm) ||
            c.lastMessageContent.toLowerCase().includes(this.searchTerm)
        );
    }

    openChat(chat: UnifiedChatItem): void {
        if (chat.type === 'group') {
            this.router.navigate(['/home/groups', chat.id, 'chat'], {
                queryParams: { name: chat.name }
            });
        } else {
            this.router.navigate(['/home/chats/chat'], {
                queryParams: { friendId: chat.id, friendName: chat.name },
            });
        }
    }

    onSearchChange(event: any): void {
        this.searchTerm = (event?.detail?.value || '').toLowerCase().trim();
    }

    goToFriends(): void {
        this.router.navigateByUrl('/home/friends');
    }

    ngOnDestroy(): void {
        this.destroy$.next();
        this.destroy$.complete();
    }
}
