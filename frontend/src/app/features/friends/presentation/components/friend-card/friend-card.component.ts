import { Component, Input, Output, EventEmitter, ChangeDetectionStrategy, ViewChild } from '@angular/core';
import { Friend } from '../../../domain/entities/friend.entity';
import { formatLastSeenLabel } from 'src/app/shared/presence/presence-label.util';
import { IonPopover } from '@ionic/angular';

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
    @ViewChild(IonPopover) popover!: IonPopover;

    @Output() sendMessage = new EventEmitter<Friend>();
    @Output() removeFriend = new EventEmitter<Friend>();

    get offlinePresenceLabel(): string | null {
        if (this.friend?.isOnline !== false) {
            return null;
        }

        return formatLastSeenLabel(this.friend.lastSeen);
    }

    onOptionsClick(event: Event): void {
        event.stopPropagation();
        // No emite nada, solo abre el popover
    }

    onSendMessage(): void {
        this.popover.dismiss();
        this.sendMessage.emit(this.friend);
    }

    onRemoveFriend(): void {
        this.popover.dismiss();
        this.removeFriend.emit(this.friend);
    }
}
