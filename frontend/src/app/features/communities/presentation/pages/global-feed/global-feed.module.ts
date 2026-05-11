import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { RouterModule } from '@angular/router';
import { GlobalFeedPage } from './global-feed.page';
import { CommunitiesComponentsModule } from '../../components/communities-components.module';
import { SharedModule } from '../../../../../shared/shared.module';
import { GroupsModule } from '../../../../groups/presentation/groups.module';
import { CommunityService } from '../../../application/community.service';
import { CommunityRepository } from '../../../domain/repositories/community.repository';
import { HttpCommunityRepository } from '../../../infrastructure/repositories/http-community.repository';

@NgModule({
  imports: [
    CommonModule,
    IonicModule,
    CommunitiesComponentsModule,
    SharedModule,
    GroupsModule,
    RouterModule.forChild([{ path: '', component: GlobalFeedPage }])
  ],
  declarations: [GlobalFeedPage],
  providers: [
    CommunityService,
    { provide: CommunityRepository, useClass: HttpCommunityRepository }
  ]
})
export class GlobalFeedPageModule {}
