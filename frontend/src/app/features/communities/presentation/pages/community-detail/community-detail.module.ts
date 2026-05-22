import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommunityDetailPage } from './community-detail.page';
import { CommunitiesComponentsModule } from '../../components/communities-components.module';
import { SharedModule } from '../../../../../shared/shared.module';
import { CommunityService } from '../../../application/community.service';
import { CommunityRepository } from '../../../domain/repositories/community.repository';
import { HttpCommunityRepository } from '../../../infrastructure/repositories/http-community.repository';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    SharedModule,
    CommunitiesComponentsModule,
    RouterModule.forChild([{ path: '', component: CommunityDetailPage }])
  ],
  declarations: [CommunityDetailPage],
  providers: [
    CommunityService,
    { provide: CommunityRepository, useClass: HttpCommunityRepository }
  ]
})
export class CommunityDetailPageModule { }
