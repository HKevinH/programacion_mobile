import { Component, OnDestroy, OnInit } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { Subject } from 'rxjs';
import { filter, takeUntil } from 'rxjs/operators';
import { AuthState } from 'src/app/features/auth/presentation/state/auth.state';
import { FriendState } from 'src/app/features/friends/presentation/state/friend.state';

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
    pendingRequestsCount$ = this.friendState.pendingRequestsCount$;
    title = 'Chats';
    contextIcon: string | null = 'notifications-outline';
    isProfileRoute = false;
    hideHeader = false;
    private readonly destroy$ = new Subject<void>();

    constructor(
        private readonly router: Router,
        private readonly authState: AuthState,
        private readonly friendState: FriendState,
    ) {}

    ngOnInit(): void {
        this.friendState.loadPendingRequests().subscribe();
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

    goToNotifications(): void {
        this.friendState.loadPendingRequests().subscribe();
        this.router.navigate(['/home/friends'], { queryParams: { tab: 'requests' } });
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
        if (url.startsWith('/home/groups')) {
            return { title: 'Grupos', contextIcon: 'layers-outline', hideHeader: false };
        }
        if (url.startsWith('/home/publications')) {
            return { title: 'Publicaciones', contextIcon: 'newspaper-outline', hideHeader: false };
        }
        if (url.startsWith('/home/profile')) {
            return { title: 'Perfil', contextIcon: null, hideHeader: false };
        }
        return { title: 'Chats', contextIcon: 'chatbubble-ellipses-outline', hideHeader: false };
    }
}
