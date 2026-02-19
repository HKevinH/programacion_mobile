import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { RouterModule, Routes } from '@angular/router';
import { SharedModule } from '../../../shared/shared.module';
import { CreateSportUseCase } from '../application/use-cases/create-sport.use-case';
import { CreateCourtUseCase } from '../application/use-cases/create-court.use-case';
import { GetSportIconsUseCase } from '../application/use-cases/get-sport-icons.use-case';
import { GetMyCourtsUseCase } from '../application/use-cases/get-my-courts.use-case';
import { GetRecentCourtsUseCase } from '../application/use-cases/get-recent-courts.use-case';
import { GetSportsUseCase } from '../application/use-cases/get-sports.use-case';
import { CourtRepository } from '../domain/repositories/court.repository';
import { SportRepository } from '../domain/repositories/sport.repository';
import { HttpCourtRepository } from '../infrastructure/repositories/http-court.repository';
import { HttpSportRepository } from '../infrastructure/repositories/http-sport.repository';
import { CourtFormComponent } from './components/court-form/court-form.component';
import { MapPickerComponent } from './components/map-picker/map-picker.component';
import { SportMultiSelectComponent } from './components/sport-multi-select/sport-multi-select.component';
import { LandlordGuard } from './guards/landlord.guard';
import { CourtCreatePage } from './pages/court-create/court-create.page';
import { MyCourtsPage } from './pages/my-courts/my-courts.page';
import { PublicationsPage } from './pages/publications/publications.page';
import { CourtDiscoverState } from './state/court-discover.state';
import { CourtManagementState } from './state/court-management.state';
import { SportManagementState } from './state/sport-management.state';

const routes: Routes = [
  { path: '', component: PublicationsPage },
  { path: 'courts/new', component: CourtCreatePage, canActivate: [LandlordGuard] },
  { path: 'courts/mine', component: MyCourtsPage, canActivate: [LandlordGuard] },
];

@NgModule({
  declarations: [
    PublicationsPage,
    CourtCreatePage,
    MyCourtsPage,
    CourtFormComponent,
    SportMultiSelectComponent,
    MapPickerComponent,
  ],
  imports: [
    CommonModule,
    IonicModule,
    ReactiveFormsModule,
    SharedModule,
    RouterModule.forChild(routes),
  ],
  providers: [
    { provide: SportRepository, useClass: HttpSportRepository },
    { provide: CourtRepository, useClass: HttpCourtRepository },
    GetSportsUseCase,
    GetSportIconsUseCase,
    GetRecentCourtsUseCase,
    CreateSportUseCase,
    GetMyCourtsUseCase,
    CreateCourtUseCase,
    SportManagementState,
    CourtManagementState,
    CourtDiscoverState,
    LandlordGuard,
  ],
})
export class PublicationsModule {}
