import { Component, Input, Output, EventEmitter, ChangeDetectionStrategy } from '@angular/core';
import { Friend } from '../../../domain/entities/friend.entity';

/**
 * FriendCardComponent — Reusable presentation component.
 * Displays a friend with online status and remove action.
 */
@Component({
    selector: 'app-friend-card',
    template: `
        <ion-item class="friend-item" lines="none">
            <ion-avatar slot="start" class="friend-avatar">
                <img 
                    [src]="friend.friendPhotoUrl || 'assets/icon/default-avatar.png'" 
                    [alt]="friend.friendName"
                />
                <div class="online-indicator" [class.online]="friend.isOnline"></div>
            </ion-avatar>

            <ion-label>
                <h2 class="friend-name">{{ friend.friendName }}</h2>
                <p class="friend-email">{{ friend.friendEmail }}</p>
                <p class="friend-status" [class.online]="friend.isOnline">
                    {{ friend.isOnline ? 'En línea' : 'Desconectado' }}
                </p>
            </ion-label>

            <ion-button 
                fill="clear" 
                color="medium"
                slot="end"
                id="friend-options-{{friend.friendId}}"
                (click)="onOptionsClick($event)"
            >
                <ion-icon name="ellipsis-vertical" slot="icon-only"></ion-icon>
            </ion-button>

            <ion-popover trigger="friend-options-{{friend.friendId}}" triggerAction="click" [showBackdrop]="true" alignment="end">
                <ng-template>
                    <ion-list>
                        <ion-item button (click)="onSendMessage()">
                            <ion-icon name="chatbubble-ellipses-outline" slot="start"></ion-icon>
                            <ion-label>Enviar mensaje</ion-label>
                        </ion-item>
                        <ion-item button color="danger" (click)="onRemoveFriend()">
                            <ion-icon name="trash-outline" slot="start"></ion-icon>
                            <ion-label>Eliminar amigo</ion-label>
                        </ion-item>
                    </ion-list>
                </ng-template>
            </ion-popover>
        </ion-item>
    `,
    styles: [`
        .friend-item {
            --padding-start: 0;
            --background: transparent;
            margin: 4px 0;
        }

        .friend-avatar {
            position: relative;
            width: 48px;
            height: 48px;
        }

        .online-indicator {
            position: absolute;
            bottom: 2px;
            right: 2px;
            width: 12px;
            height: 12px;
            border-radius: 50%;
            background-color: var(--ion-color-medium);
            border: 2px solid var(--ion-background-color);
        }

        .online-indicator.online {
            background-color: var(--ion-color-success);
        }

        .friend-name {
            font-weight: 600;
            font-size: 16px;
            margin-bottom: 2px;
        }

        .friend-email {
            font-size: 14px;
            color: var(--ion-color-medium);
            margin-bottom: 2px;
        }

        .friend-status {
            font-size: 12px;
            color: var(--ion-color-medium);
        }

        .friend-status.online {
            color: var(--ion-color-success);
        }
    `],
    changeDetection: ChangeDetectionStrategy.OnPush,
    standalone: false,
})
export class FriendCardComponent {
    @Input() friend!: Friend;

    @Output() sendMessage = new EventEmitter<Friend>();
    @Output() removeFriend = new EventEmitter<Friend>();

    onOptionsClick(event: Event): void {
        event.stopPropagation();
        // No emite nada, solo abre el popover
    }

    onSendMessage(): void {
        this.sendMessage.emit(this.friend);
    }

    onRemoveFriend(): void {
        this.removeFriend.emit(this.friend);
    }
}
