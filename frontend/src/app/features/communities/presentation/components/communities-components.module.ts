import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { CommunityPostComponent } from './community-post/community-post.component';
import { CreateCommunityModalComponent } from './create-community-modal/create-community-modal.component';
import { LinkifyPipe } from '../pipes/linkify.pipe';
import { FormsModule } from '@angular/forms';

@NgModule({
  declarations: [
    CommunityPostComponent,
    CreateCommunityModalComponent,
    LinkifyPipe
  ],
  imports: [
    CommonModule,
    IonicModule,
    FormsModule
  ],
  exports: [
    CommunityPostComponent,
    CreateCommunityModalComponent,
    LinkifyPipe
  ]
})
export class CommunitiesComponentsModule { }
