import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommunityDetailPage } from './community-detail.page';
import { CommunitiesComponentsModule } from '../../components/communities-components.module';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    CommunitiesComponentsModule,
    RouterModule.forChild([{ path: '', component: CommunityDetailPage }])
  ],
  declarations: [CommunityDetailPage]
})
export class CommunityDetailPageModule {}
