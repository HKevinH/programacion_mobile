import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { RouterModule, Routes } from '@angular/router';
import { ProfilePage } from './pages/profile/profile.page';
import { SharedModule } from '../../../shared/shared.module';
import { SportRepository } from '../../publications/domain/repositories/sport.repository';
import { HttpSportRepository } from '../../publications/infrastructure/repositories/http-sport.repository';
import { GetSportsUseCase } from '../../publications/application/use-cases/get-sports.use-case';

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
    providers: [
        { provide: SportRepository, useClass: HttpSportRepository },
        GetSportsUseCase,
    ],
})
export class ProfileModule { }
