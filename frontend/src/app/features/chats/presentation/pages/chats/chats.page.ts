import { AfterViewChecked, Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ActiveChatStateModel, ChatState } from '../../state/chat.state';
import { Message } from '../../../domain/entities/message.entity';
import { IonContent } from '@ionic/angular';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { TabsService } from 'src/app/core/services/tabs.service';

@Component({
    selector: 'app-chats',
    templateUrl: './chats.page.html',
    styleUrls: ['./chats.page.scss'],
    standalone: false,
})
export class ChatsPage implements OnInit, OnDestroy, AfterViewChecked {
    @ViewChild(IonContent) content?: IonContent;
    friendId: string | null = null;
    friendName = '';
    messages: Message[] = [];
    messageText = '';
    isTyping = false;
    currentUserId: string | null = null;
    activeChat: ActiveChatStateModel = { friendId: null, friendName: '', status: 'idle' };
    private readonly destroy$ = new Subject<void>();
    private pendingScroll = false;
    private typingStopTimeout: ReturnType<typeof setTimeout> | null = null;
    private hasEmittedTyping = false;

    constructor(
        private readonly route: ActivatedRoute,
        private readonly chatState: ChatState,
        private readonly router: Router,
        private tabState: TabsService
    ) { }

    ngOnInit(): void {
        this.currentUserId = this.chatState.getCurrentUserId();

        this.chatState.messages$
            .pipe(takeUntil(this.destroy$))
            .subscribe(msgs => {
                this.messages = msgs;
                this.pendingScroll = true;
            });

        this.chatState.activeChat$
            .pipe(takeUntil(this.destroy$))
            .subscribe((state) => {
                this.activeChat = state;
            });

        this.chatState.typing$
            .pipe(takeUntil(this.destroy$))
            .subscribe((typing) => {
                this.isTyping = typing;
            });

        this.route.queryParams
            .pipe(takeUntil(this.destroy$))
            .subscribe(params => {
                this.friendId = params['friendId'] ?? null;
                this.friendName = params['friendName'] ?? '';
                if (this.friendId) {
                    this.chatState.openChatWithFriend(this.friendId, this.friendName);
                    this.pendingScroll = true;
                }
            });

        this.tabState.hide();

    }

    ngAfterViewChecked(): void {
        if (this.pendingScroll) {
            this.pendingScroll = false;
            this.content?.scrollToBottom(200);
        }
    }

    sendMessage(): void {
        if (this.friendId && this.messageText.trim()) {
            this.emitTypingStop();
            this.chatState.sendMessage(this.friendId, this.messageText.trim());
            this.messageText = '';
            this.pendingScroll = true;
        }
    }

    onTypingInput(): void {
        if (!this.friendId || !this.canSendMessage) return;

        const hasContent = this.messageText.trim().length > 0;
        if (!hasContent) {
            this.emitTypingStop();
            return;
        }

        if (!this.hasEmittedTyping) {
            this.chatState.emitTypingStart(this.friendId);
            this.hasEmittedTyping = true;
        }

        if (this.typingStopTimeout) {
            clearTimeout(this.typingStopTimeout);
        }
        this.typingStopTimeout = setTimeout(() => {
            this.emitTypingStop();
        }, 1200);
    }

    private emitTypingStop(): void {
        if (!this.friendId || !this.hasEmittedTyping) return;
        this.chatState.emitTypingStop(this.friendId);
        this.hasEmittedTyping = false;
        if (this.typingStopTimeout) {
            clearTimeout(this.typingStopTimeout);
            this.typingStopTimeout = null;
        }
    }

    isOwnMessage(message: Message): boolean {
        return !!this.currentUserId && message.senderId === this.currentUserId;
    }

    getMessageCheckIcon(message: Message): string {
        if (message.read) return 'checkmark-done-outline';
        if (message.delivered) return 'checkmark-done-outline';
        return 'checkmark-outline';
    }

    getMessageCheckColor(message: Message): string {
        if (message.read) return 'primary';
        return 'medium';
    }

    goBackToChats(): void {
        this.chatState.clearActiveConversation();
        this.tabState.show();
        this.router.navigateByUrl('/home/chats');
    }

    get canSendMessage(): boolean {
        return !!this.friendId && this.activeChat.status !== 'creating';
    }

    ngOnDestroy(): void {
        this.emitTypingStop();
        // this.tabState.show();
        this.chatState.clearActiveConversation();
        this.destroy$.next();
        this.destroy$.complete();
    }
}
