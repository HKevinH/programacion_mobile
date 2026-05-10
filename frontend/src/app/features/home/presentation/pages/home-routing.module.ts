import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { LandlordGuard } from '../../../publications/presentation/guards/landlord.guard';

import { MainTabsComponent } from '../../../../shared/components/main-tabs/main-tabs.component';

const routes: Routes = [
  {
    path: '',
    component: MainTabsComponent,
    children: [
      {
        path: 'chats',
        loadChildren: () =>
          import('../../../chats/presentation/chats.module').then(
            (m) => m.ChatsModule,
          ),
      },
      {
        path: 'friends',
        loadChildren: () =>
          import('../../../friends/friends.module').then(
            (m) => m.FriendsModule,
          ),
      },
      {
        path: 'landlord-reservations',
        loadChildren: () =>
          import('../../../publications/presentation/pages/landlord-reservations/landlord-reservations.module').then(
            (m) => m.LandlordReservationsPageModule,
          ),
        canActivate: [LandlordGuard],
      },
      {
        path: 'my-courts',
        loadChildren: () =>
          import('../../../publications/presentation/pages/my-courts/my-courts.module').then(
            (m) => m.MyCourtsPageModule,
          ),
        canActivate: [LandlordGuard],
      },
      {
        path: 'create-court',
        loadChildren: () =>
          import('../../../publications/presentation/pages/court-create/court-create.module').then(
            (m) => m.CourtCreatePageModule,
          ),
        canActivate: [LandlordGuard],
      },
      {
        path: 'groups',
        loadChildren: () =>
          import('../../../groups/presentation/groups.module').then(
            (m) => m.GroupsModule,
          ),
      },
      {
        path: 'communities',
        loadChildren: () =>
          import('../../../communities/presentation/communities.module').then(
            (m) => m.CommunitiesModule,
          ),
      },
      {
        path: 'feed',
        loadChildren: () =>
          import('../../../communities/presentation/pages/global-feed/global-feed.module').then(
            (m) => m.GlobalFeedPageModule,
          ),
      },
      {
        path: 'publications',
        loadChildren: () =>
          import('../../../publications/presentation/publications.module').then(
            (m) => m.PublicationsModule,
          ),
      },
      {
        path: 'profile',
        loadChildren: () =>
          import('../../../profile/presentation/profile.module').then(
            (m) => m.ProfileModule,
          ),
      },
      {
        path: '',
        redirectTo: 'chats',
        pathMatch: 'full',
      },
    ],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class HomePageRoutingModule {}
