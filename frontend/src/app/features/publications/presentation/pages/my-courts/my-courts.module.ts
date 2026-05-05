import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { RouterModule, Routes } from '@angular/router';
import { MyCourtsPage } from './my-courts.page';
import { SharedModule } from 'src/app/shared/shared.module';
import { CourtComponentsModule } from '../../components/court-components.module';
import { CourtRepository } from '../../../domain/repositories/court.repository';
import { HttpCourtRepository } from '../../../infrastructure/repositories/http-court.repository';
import { GetMyCourtsUseCase } from '../../../application/use-cases/get-my-courts.use-case';
import { CreateCourtUseCase } from '../../../application/use-cases/create-court.use-case';
import { CourtManagementState } from '../../state/court-management.state';
import { GetSportsUseCase } from '../../../application/use-cases/get-sports.use-case';
import { UpdateCourtAvailabilityUseCase } from '../../../application/use-cases/update-court-availability.use-case';
import { GetCourtAvailabilityConfigUseCase } from '../../../application/use-cases/get-court-availability-config.use-case';
import { GetCourtUsageMetricsUseCase } from '../../../application/use-cases/get-court-usage-metrics.use-case';
import { GetCourtReviewsUseCase } from '../../../application/use-cases/get-court-reviews.use-case';
import { SportRepository } from '../../../domain/repositories/sport.repository';
import { HttpSportRepository } from '../../../infrastructure/repositories/http-sport.repository';
import { ColombianCurrencyPipe } from 'src/app/shared/pipes/colombian-currency.pipe';
import { CourtServiceRepository } from '../../../domain/repositories/court-service.repository';
import { HttpCourtServiceRepository } from '../../../infrastructure/repositories/http-court-service.repository';
import { GetCourtServicesUseCase } from '../../../application/use-cases/court-services.use-cases';
import { UpdateCourtUseCase } from '../../../application/use-cases/update-court.use-case';

const routes: Routes = [
  {
    path: '',
    component: MyCourtsPage
  }
];

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    IonicModule,
    SharedModule,
    CourtComponentsModule,
    RouterModule.forChild(routes),
    ColombianCurrencyPipe,
  ],
  declarations: [MyCourtsPage],
  providers: [
    { provide: CourtRepository, useClass: HttpCourtRepository },
    { provide: SportRepository, useClass: HttpSportRepository },
    { provide: CourtServiceRepository, useClass: HttpCourtServiceRepository },
    GetMyCourtsUseCase,
    CreateCourtUseCase,
    UpdateCourtUseCase,
    CourtManagementState,
    GetSportsUseCase,
    GetCourtServicesUseCase,
    UpdateCourtAvailabilityUseCase,
    GetCourtAvailabilityConfigUseCase,
    GetCourtUsageMetricsUseCase,
    GetCourtReviewsUseCase
  ]
})
export class MyCourtsPageModule {}
