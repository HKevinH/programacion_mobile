import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { RouterModule } from '@angular/router';
import { GlobalFeedPage } from './global-feed.page';
import { CommunitiesComponentsModule } from '../../components/communities-components.module';

@NgModule({
  imports: [
    CommonModule,
    IonicModule,
    CommunitiesComponentsModule,
    RouterModule.forChild([{ path: '', component: GlobalFeedPage }])
  ],
  declarations: [GlobalFeedPage]
})
export class GlobalFeedPageModule {}
