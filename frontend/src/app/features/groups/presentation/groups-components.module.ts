import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { GroupCardComponent } from './components/group-card/group-card.component';
import { CreateGroupModalComponent } from './components/create-group-modal/create-group-modal.component';
import { MemberSelectorComponent } from './components/member-selector/member-selector.component';
import { AttendanceStatusComponent } from './components/attendance-status/attendance-status.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { SharedModule } from '../../../shared/shared.module';

@NgModule({
    declarations: [
        GroupCardComponent,
        CreateGroupModalComponent,
        MemberSelectorComponent,
        AttendanceStatusComponent,
    ],
    imports: [
        CommonModule,
        IonicModule,
        FormsModule,
        ReactiveFormsModule,
        SharedModule,
    ],
    exports: [
        GroupCardComponent,
        CreateGroupModalComponent,
        MemberSelectorComponent,
        AttendanceStatusComponent,
    ]
})
export class GroupsComponentsModule { }
