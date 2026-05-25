
import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { RouteReuseStrategy } from '@angular/router';
import { IonicModule, IonicRouteStrategy } from '@ionic/angular';

import { AppComponent } from './app.component';
import { AppRoutingModule } from './app-routing.module';
import { CoreModule } from './core/core.module';
import { MessageRepository } from './features/chats/domain/repositories/message.repository';
import { HttpMessageRepository } from './features/chats/infrastructure/repositories/http-message.repository';
import { OopsPageComponent } from './shared/pages/oops-page/oops-page.component';
import { CommunityRepository } from './features/communities/domain/repositories/community.repository';
import { HttpCommunityRepository } from './features/communities/infrastructure/repositories/http-community.repository';
import { GroupRepository } from './features/groups/domain/repositories/group.repository';
import { HttpGroupRepository } from './features/groups/infrastructure/repositories/http-group.repository';
import { SportRepository } from './features/publications/domain/repositories/sport.repository';
import { HttpSportRepository } from './features/publications/infrastructure/repositories/http-sport.repository';
import { CreateGroupUseCase } from './features/groups/application/use-cases/create-group.use-case';
import { GetMyGroupsUseCase } from './features/groups/application/use-cases/get-my-groups.use-case';
import { GetGroupByIdUseCase } from './features/groups/application/use-cases/get-group-by-id.use-case';
import { AddGroupMemberUseCase } from './features/groups/application/use-cases/add-group-member.use-case';
import { RemoveGroupMemberUseCase } from './features/groups/application/use-cases/remove-group-member.use-case';
import { UpdateGroupAttendanceUseCase } from './features/groups/application/use-cases/update-group-attendance.use-case';
import { UpdateGroupReservationUseCase } from './features/groups/application/use-cases/update-group-reservation.use-case';
import { UpdateGroupUseCase } from './features/groups/application/use-cases/update-group.use-case';
import { GetMyReservationsUseCase } from './features/publications/application/use-cases/get-my-reservations.use-case';
import { GetSportsUseCase } from './features/publications/application/use-cases/get-sports.use-case';

@NgModule({
  declarations: [AppComponent, OopsPageComponent],
  imports: [
    BrowserModule,
    IonicModule.forRoot({
      scrollPadding: true,
      scrollAssist: true,
    }),
    AppRoutingModule,
    CoreModule,
  ],
  providers: [
    { provide: RouteReuseStrategy, useClass: IonicRouteStrategy },
    { provide: MessageRepository, useClass: HttpMessageRepository },
    { provide: CommunityRepository, useClass: HttpCommunityRepository },
    { provide: GroupRepository, useClass: HttpGroupRepository },
    { provide: SportRepository, useClass: HttpSportRepository },
    CreateGroupUseCase,
    GetMyGroupsUseCase,
    GetGroupByIdUseCase,
    AddGroupMemberUseCase,
    RemoveGroupMemberUseCase,
    UpdateGroupAttendanceUseCase,
    UpdateGroupReservationUseCase,
    UpdateGroupUseCase,
    GetMyReservationsUseCase,
    GetSportsUseCase,
  ],
  bootstrap: [AppComponent],
})
export class AppModule { }
