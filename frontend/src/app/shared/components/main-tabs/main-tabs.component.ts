import { Component, OnInit } from '@angular/core';
import { Router, NavigationEnd, ActivatedRouteSnapshot } from '@angular/router';
import { ActionSheetController, ModalController, NavController } from '@ionic/angular';
import { CreateCommunityModalComponent } from '../../../features/communities/presentation/components/create-community-modal/create-community-modal.component';
import { CreateGroupModalComponent } from '../../../features/groups/presentation/components/create-group-modal/create-group-modal.component';
import { combineLatest, filter, map, startWith } from 'rxjs';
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
    readonly tabs$ = combineLatest([
        this.authState.user$.pipe(map((user) => this.rolePermissionService.getTabsForRole(user?.role))),
        this.router.events.pipe(
            filter(event => event instanceof NavigationEnd),
            startWith(null),
            map(() => this.router.url)
        )
    ]).pipe(
        map(([tabs, url]) => {
            return tabs.map(tab => {
                // Mutate the "communities/groups" tab based on current URL
                if (tab.tab === 'communities' || tab.tab === 'groups') {
                    const isGroups = url?.includes('/home/groups');
                    return {
                        ...tab,
                        tab: isGroups ? 'groups' : 'communities',
                        label: isGroups ? 'Grupos' : 'Comunidad',
                        icon: 'people-outline'
                    };
                }
                return tab;
            });
        })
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
    hideGlobalFab = false;

    constructor(
        private tabState: TabsService,
        private readonly authState: AuthState,
        private readonly rolePermissionService: RolePermissionService,
        private readonly router: Router,
        private readonly modalCtrl: ModalController,
        private readonly actionSheetCtrl: ActionSheetController,
        private readonly navCtrl: NavController,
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

            // No longer hiding global FABs for social routes here as we're moving the social button
            // into the Communities page content itself.
            this.hideGlobalFab = false;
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

    trackByTab(index: number, _tab: AppTabConfig): number {
        return index;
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

    goToAdminPage(path: string): void {
        this.closeAdminMenu();
        void this.navCtrl.navigateForward(path);
    }

    async openSocialCreateMenu() {
        const actionSheet = await this.actionSheetCtrl.create({
            header: '¿Qué deseas crear?',
            cssClass: 'app-action-sheet',
            buttons: [
                {
                    text: 'Nueva Comunidad',
                    icon: 'people-outline',
                    handler: () => {
                        this.openCreateCommunityModal();
                    }
                },
                {
                    text: 'Nuevo Grupo Deportivo',
                    icon: 'trophy-outline',
                    handler: () => {
                        this.openCreateGroupModal();
                    }
                },
                {
                    text: 'Cancelar',
                    icon: 'close',
                    role: 'cancel'
                }
            ]
        });
        await actionSheet.present();
    }

    private async openCreateCommunityModal() {
        const modal = await this.modalCtrl.create({
            component: CreateCommunityModalComponent
        });
        await modal.present();
        const { data } = await modal.onDidDismiss();
        if (data) {
            // Logic to refresh if needed, but communities usually reload on enter
            if (this.router.url.includes('/home/communities')) {
                // We could emit an event here if we had a shared service for refreshing
            }
        }
    }

    private async openCreateGroupModal() {
        const modal = await this.modalCtrl.create({
            component: CreateGroupModalComponent
        });
        await modal.present();
    }
}
