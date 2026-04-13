import { Component, OnDestroy, OnInit } from '@angular/core';
import { ThemeService } from './core/services/theme.service';
import { Subject } from 'rxjs';
import { distinctUntilChanged, map, takeUntil } from 'rxjs/operators';
import { AuthState } from './features/auth/presentation/state/auth.state';
import { PushNotificationsService } from './core/services/push-notifications.service';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  styleUrls: ['app.component.scss'],
  standalone: false,
})
export class AppComponent implements OnInit, OnDestroy {
  private readonly destroy$ = new Subject<void>();

  constructor(
    private readonly themeService: ThemeService,
    private readonly authState: AuthState,
    private readonly pushNotificationsService: PushNotificationsService,
  ) { }

  ngOnInit(): void {
    // Theme is auto-applied in ThemeService constructor,
    // but we inject it here to ensure it's instantiated at startup.
    console.log(`[App] Theme initialized: ${this.themeService.currentTheme}`);

    this.authState.state$
      .pipe(
        map((state) => ({
          isAuthenticated: state.isAuthenticated,
          userId: state.user?.id,
        })),
        distinctUntilChanged(
          (prev, curr) =>
            prev.isAuthenticated === curr.isAuthenticated &&
            prev.userId === curr.userId,
        ),
        takeUntil(this.destroy$),
      )
      .subscribe(({ isAuthenticated, userId }) => {
        if (!isAuthenticated) return;
        void this.pushNotificationsService.initializeForAuthenticatedUser(userId);
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
