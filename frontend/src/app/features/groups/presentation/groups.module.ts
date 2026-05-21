import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { SharedModule } from '../../../shared/shared.module';
import { GroupsPage } from './pages/groups/groups.page';
import { GroupDetailPage } from './pages/group-detail/group-detail.page';
import { GroupChatPage } from './pages/group-chat/group-chat.page';
import { GroupsComponentsModule } from './groups-components.module';
import { GroupsRoutingModule } from './groups-routing.module';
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

@NgModule({
    declarations: [
        GroupsPage,
        GroupDetailPage,
        GroupChatPage,
    ],
    imports: [
        CommonModule,
        IonicModule,
        FormsModule,
        ReactiveFormsModule,
        SharedModule,
        GroupsComponentsModule,
        GroupsRoutingModule,
    ],
    exports: [
        GroupsComponentsModule,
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
