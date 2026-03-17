import { Component, Input, Output, EventEmitter, ChangeDetectionStrategy } from '@angular/core';
import { FriendRequest } from '../../../domain/entities/friend-request.entity';

/**
 * FriendRequestCardComponent — Reusable presentation component.
 * Displays a friend request with accept/reject actions.
 */
@Component({
    selector: 'app-friend-request-card',
    templateUrl: './friend-request-card.component.html',
    styleUrls: ['./friend-request-card.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    standalone: false,
})
export class FriendRequestCardComponent {
    @Input() request!: FriendRequest;
    @Input() showActions = true;
    @Input() isLoading = false;
    @Input() isOutgoing = false;

    @Output() accept = new EventEmitter<string>();
    @Output() reject = new EventEmitter<string>();

    get friendInfo() {
        return this.isOutgoing ? this.request.receiverInfo : this.request.senderInfo;
    }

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
