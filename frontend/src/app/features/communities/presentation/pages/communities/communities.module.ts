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

import { FormsModule } from '@angular/forms';

import { GetSportsUseCase } from '../../../../publications/application/use-cases/get-sports.use-case';
import { SportRepository } from '../../../../publications/domain/repositories/sport.repository';
import { HttpSportRepository } from '../../../../publications/infrastructure/repositories/http-sport.repository';

@NgModule({
  imports: [
    CommonModule,
    IonicModule,
    FormsModule,
    SharedModule,
    GroupsComponentsModule,
    RouterModule.forChild([{ path: '', component: CommunitiesPage }])
  ],
  declarations: [CommunitiesPage],
  providers: [
    CommunityService,
    { provide: CommunityRepository, useClass: HttpCommunityRepository },
    GetSportsUseCase,
    { provide: SportRepository, useClass: HttpSportRepository }
  ]
})
export class CommunitiesPageModule {}
