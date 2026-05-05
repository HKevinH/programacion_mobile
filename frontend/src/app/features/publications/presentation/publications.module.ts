import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { RouterModule, Routes } from '@angular/router';
import { SharedModule } from '../../../shared/shared.module';
import { CreateSportUseCase } from '../application/use-cases/create-sport.use-case';
import { CreateCourtUseCase } from '../application/use-cases/create-court.use-case';
import { GetSportIconsUseCase } from '../application/use-cases/get-sport-icons.use-case';
import { GetMyCourtsUseCase } from '../application/use-cases/get-my-courts.use-case';
import { GetRecentCourtsUseCase } from '../application/use-cases/get-recent-courts.use-case';
import { GetDiscoverCourtsUseCase } from '../application/use-cases/get-discover-courts.use-case';
import { AskCourtRecommendationsUseCase } from '../application/use-cases/ask-court-recommendations.use-case';
import { GetCourtAvailabilityUseCase } from '../application/use-cases/get-court-availability.use-case';
import { CreateCourtReservationUseCase } from '../application/use-cases/create-court-reservation.use-case';
import { CreateCourtReviewUseCase } from '../application/use-cases/create-court-review.use-case';
import { UpdateCourtAvailabilityUseCase } from '../application/use-cases/update-court-availability.use-case';
import { GetCourtAvailabilityConfigUseCase } from '../application/use-cases/get-court-availability-config.use-case';
import { GetCourtUsageMetricsUseCase } from '../application/use-cases/get-court-usage-metrics.use-case';
import { GetSportsUseCase } from '../application/use-cases/get-sports.use-case';
import { GetMyReservationsUseCase } from '../application/use-cases/get-my-reservations.use-case';
import { GetCourtReviewsUseCase } from '../application/use-cases/get-court-reviews.use-case';
import { GetLandlordReservationsUseCase } from '../application/use-cases/get-landlord-reservations.use-case';
import { UpdateCourtUseCase } from '../application/use-cases/update-court.use-case';
import { CourtRepository } from '../domain/repositories/court.repository';
import { SportRepository } from '../domain/repositories/sport.repository';
import { HttpCourtRepository } from '../infrastructure/repositories/http-court.repository';
import { HttpSportRepository } from '../infrastructure/repositories/http-sport.repository';
import { CourtServiceRepository } from '../domain/repositories/court-service.repository';
import { HttpCourtServiceRepository } from '../infrastructure/repositories/http-court-service.repository';
import { GetCourtServicesUseCase, CreateCourtServiceUseCase, UpdateCourtServiceUseCase, DeleteCourtServiceUseCase } from '../application/use-cases/court-services.use-cases';
import { CourtComponentsModule } from './components/court-components.module';
import { AthleteGuard } from './guards/athlete.guard';
import { AdminGuard } from './guards/admin.guard';
import { MyReservationsPage } from './pages/my-reservations/my-reservations.page';
import { PublicationsPage } from './pages/publications/publications.page';
import { SportsAdminPage } from './pages/sports-admin/sports-admin.page';
import { ServicesAdminPage } from './pages/services-admin/services-admin.page';
import { CourtDiscoverState } from './state/court-discover.state';
import { CourtManagementState } from './state/court-management.state';
import { SportManagementState } from './state/sport-management.state';
import { ServiceManagementState } from './state/service-management.state';
import { LandlordReservationsState } from './state/landlord-reservations.state';

// IMPORTACIÓN DEL PIPE AÑADIDA AQUÍ
import { ColombianCurrencyPipe } from '../../../shared/pipes/colombian-currency.pipe';

const routes: Routes = [
  { path: '', component: PublicationsPage },
  { path: 'reservations/mine', component: MyReservationsPage, canActivate: [AthleteGuard] },
  { path: 'sports/admin', component: SportsAdminPage, canActivate: [AdminGuard] },
  { path: 'services/admin', component: ServicesAdminPage, canActivate: [AdminGuard] },
];

@NgModule({
  declarations: [
    PublicationsPage,
    MyReservationsPage,
    SportsAdminPage,
    ServicesAdminPage,
  ],
  imports: [
    CommonModule,
    IonicModule,
    FormsModule,
    ReactiveFormsModule,
    SharedModule,
    CourtComponentsModule,
    RouterModule.forChild(routes),
    ColombianCurrencyPipe // PIPE REGISTRADO AQUÍ
  ],
  providers: [
    { provide: SportRepository, useClass: HttpSportRepository },
    { provide: CourtRepository, useClass: HttpCourtRepository },
    { provide: CourtServiceRepository, useClass: HttpCourtServiceRepository },
    GetSportsUseCase,
    GetCourtServicesUseCase,
    GetSportIconsUseCase,
    GetRecentCourtsUseCase,
    GetDiscoverCourtsUseCase,
    AskCourtRecommendationsUseCase,
    GetCourtAvailabilityUseCase,
    GetCourtAvailabilityConfigUseCase,
    CreateCourtReservationUseCase,
    CreateCourtReviewUseCase,
    GetCourtReviewsUseCase,
    UpdateCourtAvailabilityUseCase,
    GetCourtUsageMetricsUseCase,
    GetMyReservationsUseCase,
    GetLandlordReservationsUseCase,
    CreateSportUseCase,
    GetMyCourtsUseCase,
    CreateCourtUseCase,
    UpdateCourtUseCase,
    CreateCourtServiceUseCase,
    UpdateCourtServiceUseCase,
    DeleteCourtServiceUseCase,
    SportManagementState,
    CourtManagementState,
    ServiceManagementState,
    CourtDiscoverState,
    LandlordReservationsState,
    AdminGuard,
    AthleteGuard,
  ],
})
export class PublicationsModule {}