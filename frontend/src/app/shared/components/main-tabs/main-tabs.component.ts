import { Component } from '@angular/core';
import { map } from 'rxjs';
import { TabsService } from '../../../core/services/tabs.service';
import { AuthState } from '../../../features/auth/presentation/state/auth.state';
import { AppTabConfig, RolePermissionService } from '../../../core/services/role-permission.service';

/**
 * TabsLayout — Main layout with Bottom Tab Bar.
 * Wraps all authenticated views. The tab bar persists
 * across internal navigation within each tab.
 */
@Component({
    selector: 'app-main-tabs',
    templateUrl: './main-tabs.component.html',
    styleUrls: ['./main-tabs.component.scss'],
    standalone: false,
})
export class MainTabsComponent {

    showTabs = this.tabState._showTabs.asReadonly();
    readonly tabs$ = this.authState.user$.pipe(
        map((user) => this.rolePermissionService.getTabsForRole(user?.role)),
    );
    readonly showLandlordFab$ = this.authState.user$.pipe(
        map((user) => this.rolePermissionService.canSeeLandlordFab(user?.role)),
    );
    readonly showAthleteReservationsFab$ = this.authState.user$.pipe(
        map((user) => this.rolePermissionService.canSeeAthleteReservationsFab(user?.role)),
    );
    readonly showAdminSportFab$ = this.authState.user$.pipe(
        map((user) => this.rolePermissionService.canSeeAdminSportFab(user?.role)),
    );
    isLandlordMenuOpen = false;

    constructor(
        private tabState: TabsService,
        private readonly authState: AuthState,
        private readonly rolePermissionService: RolePermissionService,
    ) { }

    trackByTab(_index: number, tab: AppTabConfig): string {
        return tab.tab;
    }

    toggleLandlordMenu(): void {
        this.isLandlordMenuOpen = !this.isLandlordMenuOpen;
    }

    closeLandlordMenu(): void {
        this.isLandlordMenuOpen = false;
    }
}
