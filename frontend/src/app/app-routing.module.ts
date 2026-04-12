import { NgModule } from '@angular/core';
import { PreloadAllModules, RouterModule, Routes } from '@angular/router';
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
    loadChildren: () =>
      import('./features/home/presentation/pages/home.module').then(m => m.HomePageModule),
    canActivate: [AuthGuard],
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
    RouterModule.forRoot(routes, { preloadingStrategy: PreloadAllModules }),
  ],
  exports: [RouterModule],
})
export class AppRoutingModule { }
