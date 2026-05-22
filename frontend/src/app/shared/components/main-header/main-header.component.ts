import { Component, OnDestroy, OnInit, Input } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { Subject } from 'rxjs';
import { filter, takeUntil } from 'rxjs/operators';
import { AuthState } from 'src/app/features/auth/presentation/state/auth.state';
import { AppNotification, NotificationCenterService } from 'src/app/core/services/notification-center.service';
import { PushNotificationsService, PushRouteData } from 'src/app/core/services/push-notifications.service';

interface HeaderRouteConfig {
    title: string;
    contextIcon: string | null;
    hideHeader: boolean;
}

@Component({
    selector: 'app-main-header',
    templateUrl: './main-header.component.html',
    styleUrls: ['./main-header.component.scss'],
    standalone: false,
})
export class MainHeaderComponent implements OnInit, OnDestroy {
    user$ = this.authState.user$;
    notifications$ = this.notificationCenter.notifications$;
    unreadNotificationsCount$ = this.notificationCenter.unreadCount$;
    @Input() title = 'Chats';
    @Input() contextIcon: string | null = 'notifications-outline';
    @Input() showBackButton = false;
    @Input() backDefaultHref = '/home';
    notificationsOpen = false;
    isProfileRoute = false;
    hideHeader = false;
    private readonly destroy$ = new Subject<void>();

    constructor(
        private readonly router: Router,
        private readonly authState: AuthState,
        private readonly notificationCenter: NotificationCenterService,
        private readonly pushNotificationsService: PushNotificationsService,
    ) {}

    ngOnInit(): void {
        this.syncWithUrl(this.router.url);
        this.router.events
            .pipe(
                filter((event): event is NavigationEnd => event instanceof NavigationEnd),
                takeUntil(this.destroy$),
            )
            .subscribe((event) => this.syncWithUrl(event.urlAfterRedirects));
    }

    ngOnDestroy(): void {
        this.destroy$.next();
        this.destroy$.complete();
    }

    get showContextAction(): boolean {
        return !this.isProfileRoute && !this.hideHeader && !!this.contextIcon;
    }

    goToProfile(): void {
        if (!this.isProfileRoute) {
            this.router.navigateByUrl('/home/profile');
        }
    }

    openNotifications(): void {
        this.notificationsOpen = true;
    }

    closeNotifications(): void {
        this.notificationsOpen = false;
    }

    markAllNotificationsAsRead(): void {
        this.notificationCenter.markAllAsRead();
    }

    async onNotificationClick(notification: AppNotification): Promise<void> {
        this.notificationCenter.markAsRead(notification.id);
        this.notificationsOpen = false;
        await this.pushNotificationsService.openNotificationData(notification.data as PushRouteData | undefined);
    }

    private syncWithUrl(url: string): void {
        const config = this.resolveConfig(url);
        this.title = config.title;
        this.contextIcon = config.contextIcon;
        this.hideHeader = config.hideHeader;
        this.isProfileRoute = url.startsWith('/home/profile');
    }

    private resolveConfig(url: string): HeaderRouteConfig {
        if (url.startsWith('/home/chats/chat')) {
            return { title: '', contextIcon: null, hideHeader: true };
        }
        if (url.startsWith('/home/friends')) {
            return { title: 'Amistades', contextIcon: 'people-outline', hideHeader: false };
        }
        if (url.startsWith('/home/feed')) {
            return { title: 'Mi Muro', contextIcon: 'newspaper-outline', hideHeader: false };
        }
        if (url.startsWith('/home/communities')) {
            return { title: 'Comunidades', contextIcon: 'people-outline', hideHeader: false };
        }
        if (url.startsWith('/home/groups')) {
            return { title: 'Grupos', contextIcon: 'layers-outline', hideHeader: false };
        }
        if (url.startsWith('/home/create-court')) {
            return { title: 'Nueva Cancha', contextIcon: 'add-circle-outline', hideHeader: false };
        }
        if (url.startsWith('/home/my-courts')) {
            return { title: 'Mis Canchas', contextIcon: 'business-outline', hideHeader: false };
        }
        if (url.startsWith('/home/publications/reservations/mine')) {
            return { title: 'Mis Reservas', contextIcon: 'calendar-outline', hideHeader: false };
        }
        if (url.startsWith('/home/publications/sports/admin')) {
            return { title: 'Deportes', contextIcon: 'trophy-outline', hideHeader: false };
        }
        if (url.startsWith('/home/publications/services/admin')) {
            return { title: 'Servicios', contextIcon: 'list-circle-outline', hideHeader: false };
        }
        if (url.startsWith('/home/publications')) {
            return { title: 'Descubrir', contextIcon: 'compass-outline', hideHeader: false };
        }
        if (url.startsWith('/home/profile')) {
            return { title: 'Perfil', contextIcon: 'person-outline', hideHeader: false };
        }
        if (url.startsWith('/home/landlord-reservations')) {
            return { title: 'Gestión de Reservas', contextIcon: 'calendar-outline', hideHeader: false };
        }
        return { title: 'Chats', contextIcon: 'chatbubble-ellipses-outline', hideHeader: false };
    }
}
