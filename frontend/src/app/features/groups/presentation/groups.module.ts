import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { RouterModule, Routes } from '@angular/router';
import { GroupsPage } from './pages/groups/groups.page';
import { SharedModule } from '../../../shared/shared.module';

const routes: Routes = [
    { path: '', component: GroupsPage },
];

@NgModule({
    declarations: [GroupsPage],
    imports: [
        CommonModule,
        IonicModule,
        SharedModule,
        RouterModule.forChild(routes),
    ],
})
export class GroupsModule { }
