import { Component, Input, Output, EventEmitter, ChangeDetectionStrategy } from '@angular/core';
import { FriendRequest } from '../../../domain/entities/friend-request.entity';

/**
 * FriendRequestCardComponent — Reusable presentation component.
 * Displays a friend request with accept/reject actions.
 */
@Component({
    selector: 'app-friend-request-card',
    template: `
        <ion-card class="friend-request-card">
            <ion-card-content>
                <div class="request-content">
                    <ion-avatar class="user-avatar">
                        <img 
                            [src]="request.senderInfo?.photoUrl || 'assets/icon/default-avatar.png'" 
                            [alt]="request.senderInfo?.name || 'Usuario'"
                        />
                    </ion-avatar>
                    
                    <div class="user-info">
                        <h3 class="user-name">{{ request.senderInfo?.name || 'Usuario' }}</h3>
                        <p class="user-email">{{ request.senderInfo?.email || '' }}</p>
                        <p class="request-date">
                            <ion-icon name="time-outline"></ion-icon>
                            {{ request.createdAt | date:'short' }}
                        </p>
                    </div>
                </div>

                <div class="actions" *ngIf="showActions">
                    <ion-button 
                        color="success" 
                        size="small"
                        [disabled]="isLoading"
                        (click)="onAccept()"
                    >
                        <ion-icon name="checkmark-outline" slot="start"></ion-icon>
                        Aceptar
                    </ion-button>
                    
                    <ion-button 
                        color="danger" 
                        fill="outline"
                        size="small"
                        [disabled]="isLoading"
                        (click)="onReject()"
                    >
                        <ion-icon name="close-outline" slot="start"></ion-icon>
                        Rechazar
                    </ion-button>
                </div>

                <div class="status-badge" *ngIf="!showActions">
                    <ion-badge [color]="getStatusColor()">
                        {{ getStatusText() }}
                    </ion-badge>
                </div>
            </ion-card-content>
        </ion-card>
    `,
    styles: [`
        .friend-request-card {
            margin: 8px 0;
            border-radius: 12px;
        }

        .request-content {
            display: flex;
            align-items: center;
            gap: 16px;
            margin-bottom: 12px;
        }

        .user-avatar {
            width: 56px;
            height: 56px;
            flex-shrink: 0;
        }

        .user-info {
            flex: 1;
            min-width: 0;
        }

        .user-name {
            margin: 0 0 4px 0;
            font-size: 16px;
            font-weight: 600;
            color: var(--ion-text-color);
        }

        .user-email {
            margin: 0 0 4px 0;
            font-size: 14px;
            color: var(--ion-color-medium);
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
        }

        .request-date {
            margin: 0;
            font-size: 12px;
            color: var(--ion-color-medium);
            display: flex;
            align-items: center;
            gap: 4px;
        }

        .actions {
            display: flex;
            gap: 8px;
            justify-content: flex-end;
        }

        .status-badge {
            display: flex;
            justify-content: flex-end;
        }
    `],
    changeDetection: ChangeDetectionStrategy.OnPush,
    standalone: false,
})
export class FriendRequestCardComponent {
    @Input() request!: FriendRequest;
    @Input() showActions = true;
    @Input() isLoading = false;

    @Output() accept = new EventEmitter<string>();
    @Output() reject = new EventEmitter<string>();

    onAccept(): void {
        this.accept.emit(this.request.id);
    }

    onReject(): void {
        this.reject.emit(this.request.id);
    }

    getStatusColor(): string {
        switch (this.request.status) {
            case 'pending': return 'warning';
            case 'accepted': return 'success';
            case 'rejected': return 'danger';
            default: return 'medium';
        }
    }

    getStatusText(): string {
        switch (this.request.status) {
            case 'pending': return 'Pendiente';
            case 'accepted': return 'Aceptada';
            case 'rejected': return 'Rechazada';
            default: return 'Desconocido';
        }
    }
}
