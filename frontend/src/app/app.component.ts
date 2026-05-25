import { Component, OnDestroy, OnInit } from '@angular/core';
import { ThemeService } from './core/services/theme.service';
import { Subject } from 'rxjs';
import { distinctUntilChanged, map, takeUntil } from 'rxjs/operators';
import { AuthState } from './features/auth/presentation/state/auth.state';
import { PushNotificationsService } from './core/services/push-notifications.service';
import { Capacitor } from '@capacitor/core';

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
    if (Capacitor.isNativePlatform()) {
      this.setupKeyboardHandler();
    }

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

  private setupKeyboardHandler(): void {
    if (!window.visualViewport) return;

    window.visualViewport.addEventListener('resize', () => {
      const vp = window.visualViewport!;
      const keyboardHeight = Math.max(0, window.innerHeight - vp.height - vp.offsetTop);
      document.documentElement.style.setProperty('--keyboard-height', `${keyboardHeight}px`);

      if (keyboardHeight > 100) {
        setTimeout(() => this.scrollFocusedIntoView(keyboardHeight), 150);
      }
    });
  }

  private scrollFocusedIntoView(keyboardHeight: number): void {
    const focused = document.activeElement as HTMLElement;
    if (!focused || focused.tagName === 'BODY') return;

    const visibleBottom = window.innerHeight - keyboardHeight;
    const rect = focused.getBoundingClientRect();

    if (rect.bottom > visibleBottom - 20) {
      const ionContent = focused.closest('ion-content') as any;
      if (ionContent) {
        ionContent.scrollByPoint(0, rect.bottom - visibleBottom + 80, 300);
      } else {
        focused.scrollIntoView({ block: 'center', behavior: 'smooth' });
      }
    }
  }
}
