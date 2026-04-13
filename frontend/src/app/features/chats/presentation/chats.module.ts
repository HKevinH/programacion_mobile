import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { RouterModule, Routes } from '@angular/router';
import { ChatsPage } from './pages/chats/chats.page';
import { ChatsListPage } from './pages/chats-list/chats-list.page';
import { SharedModule } from '../../../shared/shared.module';
const routes: Routes = [
    { path: '', component: ChatsListPage },
    { path: 'chat', component: ChatsPage, data: { hideTabs: true } },
];

@NgModule({
    declarations: [ChatsPage, ChatsListPage],
    imports: [
        CommonModule,
        FormsModule,
        IonicModule,
        SharedModule,
        RouterModule.forChild(routes),
    ],
})
export class ChatsModule { }
