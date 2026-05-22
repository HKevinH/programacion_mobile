import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { CommunityPostComponent } from './community-post/community-post.component';
import { CreateCommunityModalComponent } from './create-community-modal/create-community-modal.component';
import { EditCommunityModalComponent } from './edit-community-modal/edit-community-modal.component';
import { LinkifyPipe } from '../pipes/linkify.pipe';
import { FormsModule } from '@angular/forms';
import { SharedModule } from '../../../../shared/shared.module';

@NgModule({
  declarations: [
    CommunityPostComponent,
    CreateCommunityModalComponent,
    EditCommunityModalComponent,
    LinkifyPipe
  ],
  imports: [
    CommonModule,
    IonicModule,
    FormsModule,
    SharedModule
  ],
  exports: [
    CommunityPostComponent,
    CreateCommunityModalComponent,
    EditCommunityModalComponent,
    LinkifyPipe
  ]
})
export class CommunitiesComponentsModule { }
