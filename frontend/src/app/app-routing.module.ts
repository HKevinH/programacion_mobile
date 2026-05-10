import { NgModule } from '@angular/core';
import { NoPreloading, RouterModule, Routes } from '@angular/router';
import { AuthGuard } from './features/auth/presentation/guards/auth.guard';
import { NoAuthGuard } from './features/auth/presentation/guards/auth.guard';
import { OopsPageComponent } from './shared/pages/oops-page/oops-page.component';

const routes: Routes = [
  {
    path: 'auth',
    loadChildren: () =>
      import('./features/auth/presentation/auth.module').then(m => m.AuthModule),
    canActivate: [NoAuthGuard],
  },
  {
    path: 'home',
    loadChildren: () => import('./features/home/presentation/pages/home.module').then(m => m.HomePageModule),
    canActivate: [AuthGuard]
  },
  {
    path: 'communities',
    loadChildren: () => import('./features/communities/presentation/communities.module').then(m => m.CommunitiesModule),
    canActivate: [AuthGuard]
  },
  {
    path: 'feed',
    redirectTo: 'communities/feed',
    pathMatch: 'full'
  },
  {
    path: 'chats',
    redirectTo: 'home/chats',
    pathMatch: 'full',
  },
  {
    path: '',
    redirectTo: 'auth/login',
    pathMatch: 'full',
  },
  {
    path: 'oops',
    component: OopsPageComponent,
  },
  {
    path: '**',
    redirectTo: 'oops',
  },
];

@NgModule({
  imports: [
    RouterModule.forRoot(routes, { preloadingStrategy: NoPreloading }),
  ],
  exports: [RouterModule],
})
export class AppRoutingModule { }
