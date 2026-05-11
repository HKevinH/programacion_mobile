import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { RouterModule } from '@angular/router';
import { CommunitiesPage } from './communities.page';
import { SharedModule } from '../../../../../shared/shared.module';
import { GroupsComponentsModule } from '../../../../groups/presentation/groups-components.module';
import { CommunityService } from '../../../application/community.service';
import { CommunityRepository } from '../../../domain/repositories/community.repository';
import { HttpCommunityRepository } from '../../../infrastructure/repositories/http-community.repository';

@NgModule({
  imports: [
    CommonModule,
    IonicModule,
    SharedModule,
    GroupsComponentsModule,
    RouterModule.forChild([{ path: '', component: CommunitiesPage }])
  ],
  declarations: [CommunitiesPage],
  providers: [
    CommunityService,
    { provide: CommunityRepository, useClass: HttpCommunityRepository }
  ]
})
export class CommunitiesPageModule {}
