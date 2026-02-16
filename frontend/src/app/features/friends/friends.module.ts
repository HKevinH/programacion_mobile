import { NgModule } from '@angular/core';

import { FriendsRoutingModule } from './friends-routing.module';

/**
 * FriendsModule — Main module for the friends feature.
 * Follows lazy-loading pattern for optimal bundle size.
 */
@NgModule({
    imports: [FriendsRoutingModule],
})
export class FriendsModule {}
