import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { RouterModule, Routes } from '@angular/router';
import { ChatsPage } from './pages/chats/chats.page';

const routes: Routes = [
    { path: '', component: ChatsPage },
];

@NgModule({
    declarations: [ChatsPage],
    imports: [
        CommonModule,
        IonicModule,
        RouterModule.forChild(routes),
    ],
})
export class ChatsModule { }
