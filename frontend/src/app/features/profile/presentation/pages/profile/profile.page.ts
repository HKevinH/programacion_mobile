import { Component, OnDestroy, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, Subject, takeUntil } from 'rxjs';
import { AuthState } from '../../../../../features/auth/presentation/state/auth.state';
import { ThemeService, ThemeMode } from '../../../../../core/services/theme.service';
import { UiFeedbackService } from '../../../../../core/services/ui-feedback.service';
import { GetSportsUseCase } from '../../../../../features/publications/application/use-cases/get-sports.use-case';
import { Sport } from '../../../../../features/publications/domain/entities/sport.entity';
import { User } from '../../../../../features/auth/domain/entities/user.entity';
import { CourtLocation } from '../../../../../features/publications/domain/entities/court.entity';

@Component({
    selector: 'app-profile',
    templateUrl: './profile.page.html',
    styleUrls: ['./profile.page.scss'],
    standalone: false,
})
export class ProfilePage implements OnInit, OnDestroy {
    user$ = this.authState.user$;
    sports$: Observable<Sport[]> = this.getSportsUseCase.execute();
    theme$ = this.themeService.theme$;
    selectedImagePreview: string | null = null;
    isUpdatingAvatar = false;
    isSavingPreferences = false;
    favoriteSportIds: string[] = [];
    baseLocation: CourtLocation | null = null;
    preferredRadiusKm = 15;
    readonly radiusOptions = [5, 10, 15, 20, 30, 50];
    baseCity = '';
    baseAddress = '';
    isEditingAthletePreferences = false;

    private readonly destroy$ = new Subject<void>();

    constructor(
        private readonly authState: AuthState,
        private readonly getSportsUseCase: GetSportsUseCase,
        private readonly themeService: ThemeService,
        private readonly router: Router,
        private readonly uiFeedback: UiFeedbackService,
    ) { }

    ngOnInit(): void {
        this.user$
            .pipe(takeUntil(this.destroy$))
            .subscribe((user) => this.syncPreferencesForm(user));
    }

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

    get isAthlete(): boolean {
        return this.authState.snapshot.user?.role === 'athlete';
    }

    onBaseLocationChange(location: CourtLocation): void {
        this.baseLocation = location;
    }

    onSaveAthletePreferences(): void {
        if (!this.isAthlete) {
            return;
        }

        const baseLocation = this.baseLocation
            ? {
                latitude: Number(this.baseLocation.latitude),
                longitude: Number(this.baseLocation.longitude),
                city: this.baseCity.trim() || undefined,
                address: this.baseAddress.trim() || undefined,
            }
            : null;

        this.isSavingPreferences = true;
        this.authState
            .updateAthletePreferences({
                favoriteSportIds: this.favoriteSportIds,
                baseLocation,
                preferredRadiusKm: this.preferredRadiusKm,
            })
            .pipe(takeUntil(this.destroy$))
            .subscribe({
                next: () => {
                    this.isSavingPreferences = false;
                    if (this.hasAthletePreferencesData()) {
                        this.isEditingAthletePreferences = false;
                    }
                    this.presentToast('Preferencias actualizadas', 'success');
                },
                error: () => {
                    this.isSavingPreferences = false;
                    this.presentToast('No se pudieron guardar las preferencias', 'danger');
                },
            });
    }

    onSelectProfileImage(event: Event): void {
        const input = event.target as HTMLInputElement;
        const file = input.files?.[0];
        if (!file) return;

        const MAX_SIZE_BYTES = 5 * 1024 * 1024;
        if (file.size > MAX_SIZE_BYTES) {
            input.value = '';
            this.presentToast('La imagen no puede superar 5MB', 'danger');
            return;
        }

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

    startEditingAthletePreferences(): void {
        this.isEditingAthletePreferences = true;
    }

    cancelEditingAthletePreferences(): void {
        this.syncPreferencesForm(this.authState.snapshot.user ?? null);
        this.isEditingAthletePreferences = !this.hasAthletePreferencesData();
    }

    hasAthletePreferencesData(): boolean {
        const hasSports = this.favoriteSportIds.length > 0;
        const hasLocation = Boolean(this.baseLocation);
        const hasCity = this.baseCity.trim().length > 0;
        const hasAddress = this.baseAddress.trim().length > 0;
        const hasRadius = Number.isFinite(this.preferredRadiusKm) && this.preferredRadiusKm > 0;
        return hasSports || hasLocation || hasCity || hasAddress || hasRadius;
    }

    shouldShowAthletePreferencesEditMode(): boolean {
        return this.isEditingAthletePreferences || !this.hasAthletePreferencesData();
    }

    selectedSportNames(sports: Sport[]): string[] {
        const selectedIds = new Set(this.favoriteSportIds);
        return sports
            .filter((sport) => selectedIds.has(sport.id))
            .map((sport) => sport.name);
    }

    athleteLocationSummary(): string {
        if (this.baseCity.trim()) {
            return this.baseCity.trim();
        }
        if (this.baseAddress.trim()) {
            return this.baseAddress.trim();
        }
        if (this.baseLocation) {
            return `${this.baseLocation.latitude.toFixed(3)}, ${this.baseLocation.longitude.toFixed(3)}`;
        }
        return 'Sin ubicacion configurada';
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
        await this.uiFeedback.showToast(message, color, 'top', 2200);
    }

    private syncPreferencesForm(user: User | null): void {
        if (!user?.athletePreferences) {
            this.favoriteSportIds = [];
            this.baseLocation = null;
            this.preferredRadiusKm = 15;
            this.baseCity = '';
            this.baseAddress = '';
            this.isEditingAthletePreferences = true;
            return;
        }

        this.favoriteSportIds = user.athletePreferences.favoriteSportIds ?? [];
        this.preferredRadiusKm = user.athletePreferences.preferredRadiusKm ?? 15;
        const location = user.athletePreferences.baseLocation;
        this.baseLocation = location
            ? {
                latitude: location.latitude,
                longitude: location.longitude,
            }
            : null;
        this.baseCity = location?.city ?? '';
        this.baseAddress = location?.address ?? '';
        if (!this.isSavingPreferences) {
            this.isEditingAthletePreferences = false;
        }
    }
}
