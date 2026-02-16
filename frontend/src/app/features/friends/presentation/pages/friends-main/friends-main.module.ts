import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { SharedModule } from '../../../../../shared/shared.module';
import { FriendsComponentsModule } from '../../components/friends-components.module';
import { FriendsMainPage } from './friends-main.page';

const routes: Routes = [
  {
    path: '',
    component: FriendsMainPage,
  },
];

@NgModule({
  imports: [SharedModule, FriendsComponentsModule, RouterModule.forChild(routes)],
  declarations: [FriendsMainPage],
})
export class FriendsMainPageModule {}
