import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { CommunityPostComponent } from './community-post/community-post.component';
import { LinkifyPipe } from '../pipes/linkify.pipe';

@NgModule({
  declarations: [
    CommunityPostComponent,
    LinkifyPipe
  ],
  imports: [
    CommonModule,
    IonicModule
  ],
  exports: [
    CommunityPostComponent,
    LinkifyPipe
  ]
})
export class CommunitiesComponentsModule { }
