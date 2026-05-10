import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

const routes: Routes = [
  {
    path: '',
    loadChildren: () => import('./pages/communities/communities.module').then(m => m.CommunitiesPageModule)
  },
  {
    path: 'feed',
    loadChildren: () => import('./pages/global-feed/global-feed.module').then(m => m.GlobalFeedPageModule)
  },
  {
    path: ':id',
    loadChildren: () => import('./pages/community-detail/community-detail.module').then(m => m.CommunityDetailPageModule)
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class CommunitiesRoutingModule { }
