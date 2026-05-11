import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { RouterModule, Routes } from '@angular/router';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { GroupsPage } from './pages/groups/groups.page';
import { SharedModule } from '../../../shared/shared.module';
import { GroupDetailPage } from './pages/group-detail/group-detail.page';
import { GroupCardComponent } from './components/group-card/group-card.component';
import { MemberSelectorComponent } from './components/member-selector/member-selector.component';
import { AttendanceStatusComponent } from './components/attendance-status/attendance-status.component';
import { CreateGroupModalComponent } from './components/create-group-modal/create-group-modal.component';
import { GroupRepository } from '../domain/repositories/group.repository';
import { HttpGroupRepository } from '../infrastructure/repositories/http-group.repository';
import { GroupState } from './state/group.state';
import { CreateGroupUseCase } from '../application/use-cases/create-group.use-case';
import { GetMyGroupsUseCase } from '../application/use-cases/get-my-groups.use-case';
import { GetGroupByIdUseCase } from '../application/use-cases/get-group-by-id.use-case';
import { AddGroupMemberUseCase } from '../application/use-cases/add-group-member.use-case';
import { RemoveGroupMemberUseCase } from '../application/use-cases/remove-group-member.use-case';
import { UpdateGroupAttendanceUseCase } from '../application/use-cases/update-group-attendance.use-case';
import { UpdateGroupReservationUseCase } from '../application/use-cases/update-group-reservation.use-case';
import { UpdateGroupUseCase } from '../application/use-cases/update-group.use-case';
import { SportRepository } from '../../publications/domain/repositories/sport.repository';
import { CourtRepository } from '../../publications/domain/repositories/court.repository';
import { HttpSportRepository } from '../../publications/infrastructure/repositories/http-sport.repository';
import { HttpCourtRepository } from '../../publications/infrastructure/repositories/http-court.repository';
import { GetSportsUseCase } from '../../publications/application/use-cases/get-sports.use-case';
import { GetMyReservationsUseCase } from '../../publications/application/use-cases/get-my-reservations.use-case';
import { AthleteOnlyGuard } from './guards/athlete-only.guard';

const routes: Routes = [
    { path: '', component: GroupsPage, canActivate: [AthleteOnlyGuard] },
    { path: ':id', component: GroupDetailPage, canActivate: [AthleteOnlyGuard] },
];

@NgModule({
    declarations: [
        GroupsPage,
        GroupDetailPage,
        GroupCardComponent,
        MemberSelectorComponent,
        AttendanceStatusComponent,
        CreateGroupModalComponent,
    ],
    exports: [
        CreateGroupModalComponent,
        GroupCardComponent,
    ],
    imports: [
        CommonModule,
        IonicModule,
        FormsModule,
        ReactiveFormsModule,
        SharedModule,
        RouterModule.forChild(routes),
    ],
    providers: [
        { provide: GroupRepository, useClass: HttpGroupRepository },
        { provide: SportRepository, useClass: HttpSportRepository },
        { provide: CourtRepository, useClass: HttpCourtRepository },
        CreateGroupUseCase,
        GetMyGroupsUseCase,
        GetGroupByIdUseCase,
        AddGroupMemberUseCase,
        RemoveGroupMemberUseCase,
        UpdateGroupAttendanceUseCase,
        UpdateGroupReservationUseCase,
        UpdateGroupUseCase,
        GetSportsUseCase,
        GetMyReservationsUseCase,
        GroupState,
        AthleteOnlyGuard,
    ],
})
export class GroupsModule { }
