import { Component, OnInit } from '@angular/core';
import { Router, NavigationEnd, ActivatedRouteSnapshot } from '@angular/router';
import { filter, map } from 'rxjs';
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
export class MainTabsComponent implements OnInit {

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
    isAdminMenuOpen = false;

    constructor(
        private tabState: TabsService,
        private readonly authState: AuthState,
        private readonly rolePermissionService: RolePermissionService,
        private readonly router: Router,
    ) { }

    ngOnInit(): void {
        this.router.events.pipe(
            filter(event => event instanceof NavigationEnd)
        ).subscribe(() => {
            const root = this.router.routerState.snapshot.root;
            const shouldHide = this.checkHideTabs(root);
            if (shouldHide) {
                this.tabState.hide();
            } else {
                this.tabState.show();
            }
        });
    }

    private checkHideTabs(route: ActivatedRouteSnapshot): boolean {
        if (route.data && route.data['hideTabs']) {
            return true;
        }
        if (route.children) {
            for (const child of route.children) {
                if (this.checkHideTabs(child)) {
                    return true;
                }
            }
        }
        return false;
    }

    trackByTab(_index: number, tab: AppTabConfig): string {
        return tab.tab;
    }

    toggleLandlordMenu(): void {
        this.isLandlordMenuOpen = !this.isLandlordMenuOpen;
    }

    closeLandlordMenu(): void {
        this.isLandlordMenuOpen = false;
    }

    toggleAdminMenu(): void {
        this.isAdminMenuOpen = !this.isAdminMenuOpen;
    }

    closeAdminMenu(): void {
        this.isAdminMenuOpen = false;
    }
}
