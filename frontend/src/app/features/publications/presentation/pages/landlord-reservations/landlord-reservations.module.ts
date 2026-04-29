import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { RouterModule, Routes } from '@angular/router';
import { LandlordReservationsPage } from './landlord-reservations.page';
import { SharedModule } from 'src/app/shared/shared.module';
import { CourtRepository } from '../../../domain/repositories/court.repository';
import { HttpCourtRepository } from '../../../infrastructure/repositories/http-court.repository';
import { GetLandlordReservationsUseCase } from '../../../application/use-cases/get-landlord-reservations.use-case';
import { AcceptCourtReservationUseCase } from '../../../application/use-cases/accept-court-reservation.use-case';
import { RejectCourtReservationUseCase } from '../../../application/use-cases/reject-court-reservation.use-case';
import { LandlordReservationsState } from '../../state/landlord-reservations.state';

const routes: Routes = [
  {
    path: '',
    component: LandlordReservationsPage
  }
];

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    SharedModule,
    RouterModule.forChild(routes)
  ],
  declarations: [LandlordReservationsPage],
  providers: [
    { provide: CourtRepository, useClass: HttpCourtRepository },
    GetLandlordReservationsUseCase,
    AcceptCourtReservationUseCase,
    RejectCourtReservationUseCase,
    LandlordReservationsState
  ]
})
export class LandlordReservationsPageModule {}
