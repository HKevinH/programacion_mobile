import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { GroupsPage } from './pages/groups/groups.page';
import { GroupDetailPage } from './pages/group-detail/group-detail.page';
import { GroupChatPage } from './pages/group-chat/group-chat.page';
import { AthleteOnlyGuard } from './guards/athlete-only.guard';

const routes: Routes = [
    { path: '', component: GroupsPage, canActivate: [AthleteOnlyGuard] },
    { path: ':id/chat', component: GroupChatPage, canActivate: [AthleteOnlyGuard], data: { hideTabs: true } },
    { path: ':id', component: GroupDetailPage, canActivate: [AthleteOnlyGuard] },
];

@NgModule({
    imports: [RouterModule.forChild(routes)],
    exports: [RouterModule],
})
export class GroupsRoutingModule { }
