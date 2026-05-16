import { AfterViewChecked, Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { IonContent } from '@ionic/angular';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { HttpClient } from '@angular/common/http';
import { AuthState } from '../../../../auth/presentation/state/auth.state';
import { SocketService } from '../../../../../core/services/socket.service';
import { environment } from '../../../../../../environments/environment';

interface GroupMessage {
  id: string;
  groupId: string;
  senderId: string;
  senderName: string;
  senderImageUrl?: string;
  content: string;
  createdAt: string | Date;
}

@Component({
  selector: 'app-group-chat',
  standalone: false,
  templateUrl: './group-chat.page.html',
  styleUrls: ['./group-chat.page.scss'],
})
export class GroupChatPage implements OnInit, OnDestroy, AfterViewChecked {
  @ViewChild(IonContent) content?: IonContent;

  groupId = '';
  groupName = '';
  messages: GroupMessage[] = [];
  messageText = '';
  currentUserId = '';
  private pendingScroll = false;
  private readonly destroy$ = new Subject<void>();

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private authState: AuthState,
    private socketService: SocketService,
    private http: HttpClient
  ) {}

  ngOnInit() {
    this.currentUserId = this.authState.snapshot.user?.id ?? '';
    this.groupId = this.route.snapshot.paramMap.get('id') ?? '';
    this.groupName = this.route.snapshot.queryParamMap.get('name') ?? 'Chat del Grupo';

    if (!this.groupId) {
      this.router.navigate(['/home/groups']);
      return;
    }

    this.loadHistory();
    this.joinGroupRoom();
    this.listenForMessages();
  }

  ngAfterViewChecked() {
    if (this.pendingScroll) {
      this.pendingScroll = false;
      this.content?.scrollToBottom(200);
    }
  }

  ngOnDestroy() {
    this.socketService.emit('group:chat:leave', { groupId: this.groupId });
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadHistory() {
    this.http.get<GroupMessage[]>(`${environment.apiUrl}/groups/${this.groupId}/messages`)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (msgs) => {
          this.messages = msgs;
          this.pendingScroll = true;
        },
        error: () => {}
      });
  }

  joinGroupRoom() {
    this.socketService.emit('group:chat:join', { groupId: this.groupId });
  }

  listenForMessages() {
    this.socketService.on<GroupMessage>('group:message:created')
      .pipe(takeUntil(this.destroy$))
      .subscribe((msg) => {
        if (msg.groupId === this.groupId) {
          // Avoid duplicates from self-send callback
          const exists = this.messages.some(m => m.id === msg.id);
          if (!exists) {
            this.messages.push(msg);
            this.pendingScroll = true;
          }
        }
      });
  }

  async sendMessage() {
    if (!this.messageText.trim()) return;
    const content = this.messageText.trim();
    this.messageText = '';

    try {
      const res: any = await this.socketService.emitWithAck('group:message:send', { groupId: this.groupId, content });
      if (res?.success && res.data) {
        const exists = this.messages.some((m: GroupMessage) => m.id === res.data.id);
        if (!exists) {
          this.messages.push(res.data);
          this.pendingScroll = true;
        }
      }
    } catch (err) {
      console.error('[GroupChat] Error sending message:', err);
    }
  }

  isOwnMessage(msg: GroupMessage): boolean {
    return msg.senderId === this.currentUserId;
  }

  goBack() {
    this.router.navigate(['/home/groups', this.groupId]);
  }

  getInitial(name: string): string {
    return name ? name.charAt(0).toUpperCase() : 'U';
  }
}
