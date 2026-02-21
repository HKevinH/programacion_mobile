import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { SharedModule } from '../../../../shared/shared.module';

import { FriendRequestCardComponent } from './friend-request-card/friend-request-card.component';
import { FriendCardComponent } from './friend-card/friend-card.component';
import { EmptyStateComponent } from './empty-state/empty-state.component';

/**
 * FriendsComponentsModule — Shared components for the friends feature.
 * Components declared here are reused across multiple pages.
 */
@NgModule({
    imports: [CommonModule, IonicModule, SharedModule],
    declarations: [
        FriendRequestCardComponent,
        FriendCardComponent,
        EmptyStateComponent,
    ],
    exports: [
        FriendRequestCardComponent,
        FriendCardComponent,
        EmptyStateComponent,
    ],
})
export class FriendsComponentsModule {}
