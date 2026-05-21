import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';

import { HomePageRoutingModule } from './home-routing.module';
import { MainTabsComponent } from '../../../../shared/components/main-tabs/main-tabs.component';
import { CommunityRepository } from '../../../communities/domain/repositories/community.repository';
import { HttpCommunityRepository } from '../../../communities/infrastructure/repositories/http-community.repository';

@NgModule({
  imports: [CommonModule, FormsModule, IonicModule, HomePageRoutingModule],
  declarations: [MainTabsComponent],
  providers: [
    { provide: CommunityRepository, useClass: HttpCommunityRepository }
  ]
})
export class HomePageModule {}
