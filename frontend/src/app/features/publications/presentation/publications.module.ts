import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { RouterModule, Routes } from '@angular/router';
import { SharedModule } from '../../../shared/shared.module';
import { CreateSportUseCase } from '../application/use-cases/create-sport.use-case';
import { GetSportIconsUseCase } from '../application/use-cases/get-sport-icons.use-case';
import { GetSportsUseCase } from '../application/use-cases/get-sports.use-case';
import { SportRepository } from '../domain/repositories/sport.repository';
import { HttpSportRepository } from '../infrastructure/repositories/http-sport.repository';
import { PublicationsPage } from './pages/publications/publications.page';
import { SportManagementState } from './state/sport-management.state';

const routes: Routes = [{ path: '', component: PublicationsPage }];

@NgModule({
  declarations: [PublicationsPage],
  imports: [
    CommonModule,
    IonicModule,
    ReactiveFormsModule,
    SharedModule,
    RouterModule.forChild(routes),
  ],
  providers: [
    { provide: SportRepository, useClass: HttpSportRepository },
    GetSportsUseCase,
    GetSportIconsUseCase,
    CreateSportUseCase,
    SportManagementState,
  ],
})
export class PublicationsModule {}
