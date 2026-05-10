import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { RouterModule } from '@angular/router';
import { CommunitiesPage } from './communities.page';

@NgModule({
  imports: [
    CommonModule,
    IonicModule,
    RouterModule.forChild([{ path: '', component: CommunitiesPage }])
  ],
  declarations: [CommunitiesPage]
})
export class CommunitiesPageModule {}
