import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { RouterModule, Routes } from '@angular/router';
import { SharedModule } from '../../../shared/shared.module';
import { PublicationsPage } from './pages/publications/publications.page';

const routes: Routes = [{ path: '', component: PublicationsPage }];

@NgModule({
  declarations: [PublicationsPage],
  imports: [
    CommonModule,
    IonicModule,
    SharedModule,
    RouterModule.forChild(routes),
  ],
})
export class PublicationsModule {}
