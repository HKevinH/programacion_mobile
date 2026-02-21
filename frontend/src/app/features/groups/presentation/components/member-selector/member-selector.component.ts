import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Friend } from '../../../../friends/domain/entities/friend.entity';

@Component({
    selector: 'app-member-selector',
    templateUrl: './member-selector.component.html',
    styleUrls: ['./member-selector.component.scss'],
    standalone: false,
})
export class MemberSelectorComponent {
    @Input() availableFriends: Friend[] = [];
    @Input() excludedUserIds: string[] = [];
    @Input() isLoading = false;
    @Output() addMember = new EventEmitter<string>();

    isPanelOpen = false;

    get selectableFriends(): Friend[] {
        const excluded = new Set(this.excludedUserIds);
        return this.availableFriends.filter((friend) => !excluded.has(friend.friendId));
    }

    togglePanel(): void {
        this.isPanelOpen = !this.isPanelOpen;
    }

    onAddMember(userId: string): void {
        if (!userId || this.isLoading) return;
        this.addMember.emit(userId);
        this.isPanelOpen = false;
    }
}
