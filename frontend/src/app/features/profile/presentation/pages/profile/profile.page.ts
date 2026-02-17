import { Component, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { AuthState } from '../../../../../features/auth/presentation/state/auth.state';
import { ThemeService, ThemeMode } from '../../../../../core/services/theme.service';
import { ToastController } from '@ionic/angular';

@Component({
    selector: 'app-profile',
    templateUrl: './profile.page.html',
    styleUrls: ['./profile.page.scss'],
    standalone: false,
})
export class ProfilePage implements OnDestroy {
    user$ = this.authState.user$;
    theme$ = this.themeService.theme$;
    selectedImagePreview: string | null = null;
    isUpdatingAvatar = false;

    private readonly destroy$ = new Subject<void>();

    constructor(
        private readonly authState: AuthState,
        private readonly themeService: ThemeService,
        private readonly router: Router,
        private readonly toastController: ToastController,
    ) { }

    ngOnDestroy(): void {
        this.destroy$.next();
        this.destroy$.complete();
    }

    toggleTheme(): void {
        this.themeService.toggleTheme();
    }

    onThemeToggle(event: any): void {
        this.themeService.setTheme(event?.detail?.checked ? 'dark' : 'light');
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

    onSelectProfileImage(event: Event): void {
        const input = event.target as HTMLInputElement;
        const file = input.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = () => {
            this.selectedImagePreview = typeof reader.result === 'string' ? reader.result : null;
        };
        reader.readAsDataURL(file);

        this.isUpdatingAvatar = true;
        this.authState.updateProfileImage(file)
            .pipe(takeUntil(this.destroy$))
            .subscribe({
                next: () => {
                    this.selectedImagePreview = null;
                    this.isUpdatingAvatar = false;
                    input.value = '';
                    this.presentToast('Foto de perfil actualizada', 'success');
                },
                error: () => {
                    this.selectedImagePreview = null;
                    this.isUpdatingAvatar = false;
                    input.value = '';
                    this.presentToast('No se pudo actualizar la foto', 'danger');
                },
            });
    }

    async onUseDefaultAvatar(): Promise<void> {
        if (this.isUpdatingAvatar) return;

        this.isUpdatingAvatar = true;
        this.selectedImagePreview = 'assets/icon/default-avatar.png';

        try {
            const response = await fetch('assets/icon/default-avatar.png');
            const avatarBlob = await response.blob();
            const avatarFile = new File(
                [avatarBlob],
                'default-avatar.png',
                { type: avatarBlob.type || 'image/png' },
            );

            this.authState.updateProfileImage(avatarFile)
                .pipe(takeUntil(this.destroy$))
                .subscribe({
                    next: () => {
                        this.selectedImagePreview = null;
                        this.isUpdatingAvatar = false;
                        this.presentToast('Avatar por defecto aplicado', 'success');
                    },
                    error: () => {
                        this.selectedImagePreview = null;
                        this.isUpdatingAvatar = false;
                        this.presentToast('No se pudo aplicar el avatar por defecto', 'danger');
                    },
                });
        } catch {
            this.selectedImagePreview = null;
            this.isUpdatingAvatar = false;
            this.presentToast('No se pudo cargar el avatar por defecto', 'danger');
        }
    }

    private async presentToast(message: string, color: 'success' | 'danger'): Promise<void> {
        const toast = await this.toastController.create({
            message,
            duration: 2200,
            color,
            position: 'top',
        });
        await toast.present();
    }
}
