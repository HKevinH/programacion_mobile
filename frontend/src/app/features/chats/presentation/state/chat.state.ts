import { Injectable } from '@angular/core';
import { BehaviorSubject, from, of, Subscription } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { Message } from '../../domain/entities/message.entity';
import { SocketService } from 'src/app/core/services/socket.service';
import { ActiveChatItem, MessageRepository } from '../../domain/repositories/message.repository';
import { TokenService } from 'src/app/features/auth/infrastructure/services/token.service';
import { CHAT_SOCKET_EVENTS } from '../../infrastructure/socket-events';

export type ActiveChatStatus = 'idle' | 'inexistent' | 'creating' | 'active';

export interface ActiveChatStateModel {
    friendId: string | null;
    friendName: string;
    status: ActiveChatStatus;
}

interface MessageReadEvent {
    readerId: string;
    peerId: string;
    messageIds: string[];
}

interface MessageDeliveredEvent {
    senderId: string;
    receiverId: string;
    messageIds: string[];
}

interface TypingEvent {
    userId: string;
    peerId: string;
    isTyping: boolean;
}

@Injectable({ providedIn: 'root' })
export class ChatState {
    private conversationsSubject = new BehaviorSubject<ActiveChatItem[]>([]);
    readonly conversations$ = this.conversationsSubject.asObservable();

    private activeChatSubject = new BehaviorSubject<ActiveChatStateModel>({
        friendId: null,
        friendName: '',
        status: 'idle',
    });
    readonly activeChat$ = this.activeChatSubject.asObservable();

    private messagesSubject = new BehaviorSubject<Message[]>([]);
    readonly messages$ = this.messagesSubject.asObservable();
    private typingSubject = new BehaviorSubject<boolean>(false);
    readonly typing$ = this.typingSubject.asObservable();

    private currentFriendId: string | null = null;
    private currentUserId: string | null = null;
    private socketEventsSubscription = new Subscription();

    constructor(
        private readonly messageRepo: MessageRepository,
        private readonly socketService: SocketService,
        private readonly tokenService: TokenService
    ) {}

    private bindSocketEvents(): void {
        this.socketEventsSubscription.unsubscribe();
        this.socketEventsSubscription = new Subscription();

        this.socketEventsSubscription.add(
        this.socketService
            .on<{ data: Message }>(CHAT_SOCKET_EVENTS.MESSAGE_CREATED)
            .subscribe(({ data }) => {
                const activeFriendId = this.currentFriendId;
                const currentUserId = this.currentUserId;
                if (!currentUserId) return;

                this.upsertConversationFromMessage(data, currentUserId);

                if (!activeFriendId) return;
                const isActiveConversation =
                    (data.senderId === activeFriendId && data.receiverId === currentUserId) ||
                    (data.senderId === currentUserId && data.receiverId === activeFriendId);
                if (isActiveConversation) {
                    this.appendMessage(data);
                    this.patchActiveChat({ status: 'active' });
                    this.markConversationAsReadLocally(activeFriendId);
                    if (data.receiverId === currentUserId) {
                        this.emitMarkRead(activeFriendId);
                    }
                }
            })
        );

        this.socketEventsSubscription.add(
        this.socketService
            .on<MessageReadEvent>(CHAT_SOCKET_EVENTS.MESSAGE_READ)
            .subscribe((payload) => {
                this.applyReadReceipt(payload);
            })
        );

        this.socketEventsSubscription.add(
        this.socketService
            .on<MessageDeliveredEvent>(CHAT_SOCKET_EVENTS.MESSAGE_DELIVERED)
            .subscribe((payload) => {
                this.applyDeliveredReceipt(payload);
            })
        );

        this.socketEventsSubscription.add(
        this.socketService
            .on<TypingEvent>(CHAT_SOCKET_EVENTS.TYPING_START)
            .subscribe((payload) => this.applyTypingEvent(payload, true))
        );

        this.socketEventsSubscription.add(
        this.socketService
            .on<TypingEvent>(CHAT_SOCKET_EVENTS.TYPING_STOP)
            .subscribe((payload) => this.applyTypingEvent(payload, false))
        );
    }

    private extractCurrentUserId(token?: string): string | null {
        if (!token) return null;
        const payload = this.tokenService.decodePayload(token);
        const uid = payload?.['user_id'] ?? payload?.['sub'];
        return typeof uid === 'string' && uid.length > 0 ? uid : null;
    }

    private appendMessage(message: Message): void {
        const exists = this.messagesSubject.value.some((item) => item.id === message.id);
        if (!exists) {
            this.messagesSubject.next([...this.messagesSubject.value, message]);
        }
    }

    private patchActiveChat(patch: Partial<ActiveChatStateModel>): void {
        this.activeChatSubject.next({ ...this.activeChatSubject.value, ...patch });
    }

    private upsertConversationFromMessage(message: Message, currentUserId: string): void {
        const friendId = message.senderId === currentUserId ? message.receiverId : message.senderId;
        if (!friendId) return;

        const current = [...this.conversationsSubject.value];
        const existingIndex = current.findIndex((chat) => chat.friendId === friendId);
        const existing = existingIndex >= 0 ? current[existingIndex] : undefined;

        const isIncomingUnread = message.receiverId === currentUserId && !message.read;
        const unreadCount = existing
            ? isIncomingUnread
                ? existing.unreadCount + 1
                : existing.unreadCount
            : isIncomingUnread
                ? 1
                : 0;

        const nextConversation: ActiveChatItem = {
            friendId,
            friendName: existing?.friendName || 'Contacto',
            friendPhotoUrl: existing?.friendPhotoUrl || null,
            lastMessage: message,
            unreadCount,
        };

        if (existingIndex >= 0) {
            current.splice(existingIndex, 1);
        }
        current.unshift(nextConversation);
        this.conversationsSubject.next(current);

        // Si es conversación nueva, sincroniza para traer nombre/foto reales desde backend.
        if (!existing) {
            this.loadConversations();
        }
    }

    private markConversationAsReadLocally(friendId: string): void {
        const userId = this.currentUserId;
        if (!userId) return;

        const updated = this.conversationsSubject.value.map((chat) => {
            if (chat.friendId !== friendId) return chat;
            const isLastMessageToCurrentUser = chat.lastMessage.receiverId === userId;
            return {
                ...chat,
                unreadCount: 0,
                lastMessage: isLastMessageToCurrentUser
                    ? { ...chat.lastMessage, read: true }
                    : chat.lastMessage,
            };
        });
        this.conversationsSubject.next(updated);
    }

    private applyReadReceipt(payload: MessageReadEvent): void {
        const userId = this.currentUserId;
        if (!userId || !payload?.messageIds?.length) return;

        const messageIds = new Set(payload.messageIds);

        const updatedMessages = this.messagesSubject.value.map((message) => {
            if (!messageIds.has(message.id)) return message;
            return { ...message, read: true, delivered: true };
        });
        this.messagesSubject.next(updatedMessages);

        const updatedConversations = this.conversationsSubject.value.map((conversation) => {
            if (!messageIds.has(conversation.lastMessage.id)) return conversation;
            return {
                ...conversation,
                lastMessage: { ...conversation.lastMessage, read: true, delivered: true },
                unreadCount:
                    payload.readerId === userId
                        ? 0
                        : conversation.unreadCount,
            };
        });
        this.conversationsSubject.next(updatedConversations);
    }

    private applyDeliveredReceipt(payload: MessageDeliveredEvent): void {
        const userId = this.currentUserId;
        if (!userId || !payload?.messageIds?.length) return;
        if (payload.senderId !== userId) return;

        const messageIds = new Set(payload.messageIds);

        const updatedMessages = this.messagesSubject.value.map((message) => {
            if (!messageIds.has(message.id)) return message;
            return { ...message, delivered: true };
        });
        this.messagesSubject.next(updatedMessages);

        const updatedConversations = this.conversationsSubject.value.map((conversation) => {
            if (!messageIds.has(conversation.lastMessage.id)) return conversation;
            return {
                ...conversation,
                lastMessage: { ...conversation.lastMessage, delivered: true },
            };
        });
        this.conversationsSubject.next(updatedConversations);
    }

    private applyTypingEvent(payload: TypingEvent, isTyping: boolean): void {
        const activeFriendId = this.currentFriendId;
        const currentUserId = this.currentUserId;
        if (!activeFriendId || !currentUserId) return;
        if (payload.userId !== activeFriendId || payload.peerId !== currentUserId) return;
        this.typingSubject.next(isTyping);
    }

    private switchConversation(friendId: string): void {
        if (this.currentFriendId && this.currentFriendId !== friendId) {
            this.socketService.emit(CHAT_SOCKET_EVENTS.CONVERSATION_LEAVE, { peerId: this.currentFriendId });
        }
        this.currentFriendId = friendId;
        this.socketService.emit(CHAT_SOCKET_EVENTS.CONVERSATION_JOIN, { peerId: friendId });
    }

    loadConversations(): void {
        if (!this.currentUserId) {
            this.conversationsSubject.next([]);
            return;
        }
        this.messageRepo.getActiveChats().subscribe((chats) => {
            const validChats = chats.filter((chat) => !!chat.friendId && !!chat.lastMessage);
            this.conversationsSubject.next(validChats);
        });
    }

    openChatWithFriend(friendId: string, friendName: string = ''): void {
        this.switchConversation(friendId);
        const existing = this.conversationsSubject.value.find((chat) => chat.friendId === friendId);
        this.patchActiveChat({
            friendId,
            friendName: friendName || existing?.friendName || '',
            status: existing ? 'active' : 'inexistent',
        });
        this.markConversationAsReadLocally(friendId);
        this.emitMarkRead(friendId);
        this.loadMessages(friendId);
    }

    private loadMessages(friendId: string): void {
        this.switchConversation(friendId);
        this.messageRepo.getMessagesWithFriend(friendId).subscribe(messages => {
            this.messagesSubject.next(messages);
            this.patchActiveChat({
                status: messages.length > 0 ? 'active' : this.activeChatSubject.value.status === 'creating' ? 'creating' : 'inexistent',
            });
        });
    }

    sendMessage(friendId: string, content: string): void {
        const trimmed = content.trim();
        if (!trimmed) return;

        const current = this.activeChatSubject.value;
        if (!current.friendId || current.friendId !== friendId) {
            this.openChatWithFriend(friendId, current.friendName);
        }
        if (this.activeChatSubject.value.status === 'inexistent') {
            this.patchActiveChat({ status: 'creating' });
        }

        const payload = { receiverId: friendId, content: trimmed };
        from(this.socketService.emitWithAck<{ success: boolean; data?: Message; error?: string }>(
            CHAT_SOCKET_EVENTS.MESSAGE_SEND,
            payload
        ))
            .pipe(
                catchError(() =>
                    this.messageRepo.sendMessage(friendId, trimmed).pipe(
                        catchError(() => of(null))
                    )
                )
            )
            .subscribe((response) => {
                if (!response) {
                    this.patchActiveChat({ status: 'inexistent' });
                    return;
                }
                const message = 'success' in (response as any)
                    ? (response as { success: boolean; data?: Message }).data
                    : response;
                if (message) {
                    this.appendMessage(message as Message);
                    this.typingSubject.next(false);
                    if (this.currentUserId) {
                        this.upsertConversationFromMessage(message as Message, this.currentUserId);
                    }
                    this.patchActiveChat({ status: 'active' });
                    return;
                }
                this.patchActiveChat({ status: 'inexistent' });
            });
    }

    getActiveFriendId(): string | null {
        return this.currentFriendId;
    }

    getCurrentUserId(): string | null {
        return this.currentUserId;
    }

    getActiveChatSnapshot(): ActiveChatStateModel {
        return this.activeChatSubject.value;
    }

    emitTypingStart(friendId: string): void {
        this.socketService.emit(CHAT_SOCKET_EVENTS.TYPING_START, { peerId: friendId });
    }

    emitTypingStop(friendId: string): void {
        this.socketService.emit(CHAT_SOCKET_EVENTS.TYPING_STOP, { peerId: friendId });
    }

    emitMarkRead(friendId: string): void {
        this.socketService.emit(CHAT_SOCKET_EVENTS.MESSAGE_MARK_READ, { peerId: friendId });
    }

    clearActiveConversation(): void {
        if (this.currentFriendId) {
            this.socketService.emit(CHAT_SOCKET_EVENTS.CONVERSATION_LEAVE, { peerId: this.currentFriendId });
            this.socketService.emit(CHAT_SOCKET_EVENTS.TYPING_STOP, { peerId: this.currentFriendId });
        }
        this.currentFriendId = null;
        this.messagesSubject.next([]);
        this.typingSubject.next(false);
        this.activeChatSubject.next({
            friendId: null,
            friendName: '',
            status: 'idle',
        });
    }

    async startSession(token: string): Promise<void> {
        this.currentUserId = this.extractCurrentUserId(token);
        await this.socketService.connect(token);
        this.bindSocketEvents();
        this.clearConversationState();
        this.loadConversations();
    }

    resetSession(): void {
        this.socketEventsSubscription.unsubscribe();
        this.socketEventsSubscription = new Subscription();
        this.clearConversationState();
        this.currentUserId = null;
        this.socketService.disconnect();
    }

    private clearConversationState(): void {
        this.currentFriendId = null;
        this.conversationsSubject.next([]);
        this.messagesSubject.next([]);
        this.typingSubject.next(false);
        this.activeChatSubject.next({
            friendId: null,
            friendName: '',
            status: 'idle',
        });
    }
}
