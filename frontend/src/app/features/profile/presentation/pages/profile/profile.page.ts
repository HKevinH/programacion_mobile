import { Component, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { AuthState } from '../../../../../features/auth/presentation/state/auth.state';
import { ThemeService, ThemeMode } from '../../../../../core/services/theme.service';

@Component({
    selector: 'app-profile',
    templateUrl: './profile.page.html',
    styleUrls: ['./profile.page.scss'],
    standalone: false,
})
export class ProfilePage implements OnDestroy {
    user$ = this.authState.user$;
    theme$ = this.themeService.theme$;

    private readonly destroy$ = new Subject<void>();

    constructor(
        private readonly authState: AuthState,
        private readonly themeService: ThemeService,
        private readonly router: Router,
    ) { }

    ngOnDestroy(): void {
        this.destroy$.next();
        this.destroy$.complete();
    }

    toggleTheme(): void {
        this.themeService.toggleTheme();
    }

    get currentTheme(): ThemeMode {
        return this.themeService.currentTheme;
    }

    onLogout(): void {
        this.authState.logout()
            .pipe(takeUntil(this.destroy$))
            .subscribe({
                next: () => this.router.navigate(['/auth/login']),
                error: () => this.router.navigate(['/auth/login']),
            });
    }
}
