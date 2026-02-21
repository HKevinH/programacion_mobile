import { Component, Input, Output, EventEmitter, ChangeDetectionStrategy } from '@angular/core';
import { Friend } from '../../../domain/entities/friend.entity';

/**
 * FriendCardComponent — Reusable presentation component.
 * Displays a friend with online status and remove action.
 */
@Component({
    selector: 'app-friend-card',
    templateUrl: './friend-card.component.html',
    styleUrls: ['./friend-card.component.scss'],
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
