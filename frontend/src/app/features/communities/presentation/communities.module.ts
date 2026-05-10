import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { FormsModule } from '@angular/forms';
import { CommunitiesRoutingModule } from './communities-routing.module';
import { CreateCommunityModalComponent } from './components/create-community-modal/create-community-modal.component';
import { CommunityRepository } from '../domain/repositories/community.repository';
import { HttpCommunityRepository } from '../infrastructure/repositories/http-community.repository';

@NgModule({
  declarations: [CreateCommunityModalComponent],
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    CommunitiesRoutingModule
  ],
  providers: [
    { provide: CommunityRepository, useClass: HttpCommunityRepository }
  ]
})
export class CommunitiesModule { }
