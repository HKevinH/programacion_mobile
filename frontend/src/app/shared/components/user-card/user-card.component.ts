import { Component, Input, Output, EventEmitter, ChangeDetectionStrategy } from '@angular/core';

/**
 * User data interface for the UserCard component.
 */
export interface UserCardData {
    readonly id: string;
    readonly name: string;
    readonly email: string;
    readonly photoUrl?: string | null;
    readonly isOnline?: boolean;
    readonly subtitle?: string;
}

/**
 * Action button configuration for the UserCard.
 */
export interface UserCardAction {
    readonly id: string;
    readonly icon: string;
    readonly label: string;
    readonly color?: string;
    readonly fill?: 'solid' | 'outline' | 'clear';
    readonly disabled?: boolean;
}

/**
 * UserCardComponent — Generic reusable presentation component.
 * Displays user information with configurable actions.
 * Can be used across the entire application for consistent user display.
 */
@Component({
    selector: 'app-user-card',
    templateUrl: './user-card.component.html',
    styleUrls: ['./user-card.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    standalone: false,
})
export class UserCardComponent {
    @Input() user!: UserCardData;
    @Input() actions: UserCardAction[] = [];
    @Input() showOnlineStatus = true;
    @Input() showOptionsButton = false;
    @Input() isLoading = false;
    @Input() compact = false;

    @Output() actionClick = new EventEmitter<{ actionId: string; user: UserCardData }>();
    @Output() optionsClick = new EventEmitter<{ user: UserCardData; event: Event }>();
    @Output() cardClick = new EventEmitter<UserCardData>();

    readonly defaultAvatar = 'assets/icon/default-avatar.png';

    onActionClick(actionId: string, event: Event): void {
        event.stopPropagation();
        this.actionClick.emit({ actionId, user: this.user });
    }

    onOptionsClick(event: Event): void {
        event.stopPropagation();
        this.optionsClick.emit({ user: this.user, event });
    }

    onCardClick(): void {
        this.cardClick.emit(this.user);
    }
}
