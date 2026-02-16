import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

/**
 * Friends feature routing configuration.
 * All routes are lazy-loaded for better performance.
 */
const routes: Routes = [
  {
    path: '',
    loadChildren: () => import('./presentation/pages/friends-main/friends-main.module').then(m => m.FriendsMainPageModule),
  },
];

@NgModule({
    imports: [RouterModule.forChild(routes)],
    exports: [RouterModule],
})
export class FriendsRoutingModule {}
