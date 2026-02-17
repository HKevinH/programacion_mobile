import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { RouterModule, Routes } from '@angular/router';
import { ProfilePage } from './pages/profile/profile.page';
import { SharedModule } from '../../../shared/shared.module';

const routes: Routes = [
    { path: '', component: ProfilePage },
];

@NgModule({
    declarations: [ProfilePage],
    imports: [
        CommonModule,
        IonicModule,
        SharedModule,
        RouterModule.forChild(routes),
    ],
})
export class ProfileModule { }
