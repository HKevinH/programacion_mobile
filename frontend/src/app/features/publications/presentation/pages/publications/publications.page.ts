import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Observable, Subject, takeUntil, map, distinctUntilChanged, filter } from 'rxjs';
import { User } from '../../../../auth/domain/entities/user.entity';
import { AuthState } from '../../../../auth/presentation/state/auth.state';
import { Court, CourtLocation } from '../../../domain/entities/court.entity';
import { Sport, SportIcon } from '../../../domain/entities/sport.entity';
import { CourtManagementState } from '../../state/court-management.state';
import { SportManagementState } from '../../state/sport-management.state';
import { CourtFormValue } from '../../components/court-form/court-form.component';

@Component({
  selector: 'app-publications',
  templateUrl: './publications.page.html',
  styleUrls: ['./publications.page.scss'],
  standalone: false,
})
export class PublicationsPage implements OnInit, OnDestroy {
  sportForm!: FormGroup;

  readonly user$: Observable<User | null> = this.authState.user$;
  readonly isAdmin$: Observable<boolean> = this.authState.user$.pipe(
    map((user) => user?.role === 'admin'),
  );
  readonly isCourtLandlord$: Observable<boolean> = this.authState.user$.pipe(
    map((user) => user?.role === 'court_landlord'),
  );
  readonly sports$: Observable<Sport[]> = this.sportManagementState.sports$;
  readonly icons$: Observable<SportIcon[]> = this.sportManagementState.icons$;
  readonly isLoading$: Observable<boolean> = this.sportManagementState.isLoading$;
  readonly error$: Observable<string | null> = this.sportManagementState.error$;
  readonly successMessage$: Observable<string | null> = this.sportManagementState.successMessage$;
  readonly courts$: Observable<Court[]> = this.courtManagementState.courts$;
  readonly courtLoading$: Observable<boolean> = this.courtManagementState.isLoading$;
  readonly courtError$: Observable<string | null> = this.courtManagementState.error$;
  readonly courtSuccessMessage$: Observable<string | null> = this.courtManagementState.successMessage$;

  private readonly destroy$ = new Subject<void>();

  constructor(
    private readonly fb: FormBuilder,
    private readonly authState: AuthState,
    private readonly sportManagementState: SportManagementState,
    private readonly courtManagementState: CourtManagementState,
  ) {}

  ngOnInit(): void {
    this.sportForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(60)]],
      iconKey: ['', [Validators.required]],
    });

    this.sportManagementState.loadSports().pipe(takeUntil(this.destroy$)).subscribe();
    this.sportManagementState.loadIconCatalog().pipe(takeUntil(this.destroy$)).subscribe();
    this.isCourtLandlord$
      .pipe(
        distinctUntilChanged(),
        filter((isLandlord) => isLandlord),
        takeUntil(this.destroy$),
      )
      .subscribe(() => {
        this.courtManagementState.loadMyCourts().pipe(takeUntil(this.destroy$)).subscribe();
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  createSport(): void {
    if (this.sportForm.invalid) {
      this.sportForm.markAllAsTouched();
      return;
    }

    const { name, iconKey } = this.sportForm.value as { name: string; iconKey: string };
    this.sportManagementState.createSport(name, iconKey)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => this.sportForm.reset({ name: '', iconKey: '' }),
        error: () => {
          // Error handled in SportManagementState.
        },
      });
  }

  selectIcon(iconKey: string): void {
    this.sportForm.patchValue({ iconKey });
    this.sportForm.get('iconKey')?.markAsTouched();
  }

  isIconSelected(iconKey: string): boolean {
    return this.sportForm.get('iconKey')?.value === iconKey;
  }

  get nameControl() {
    return this.sportForm.get('name');
  }

  get iconKeyControl() {
    return this.sportForm.get('iconKey');
  }

  trackByIconKey(_index: number, icon: SportIcon): string {
    return icon.key;
  }

  trackBySportId(_index: number, sport: Sport): string {
    return sport.id;
  }

  trackByCourtId(_index: number, court: Court): string {
    return court.id;
  }

  createCourt(payload: CourtFormValue): void {
    this.courtManagementState
      .createCourt(payload)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        error: () => {
          // Error handled in CourtManagementState.
        },
      });
  }

  resolveSportNames(sportIds: string[], sports: Sport[]): string {
    if (!sportIds.length || !sports.length) {
      return 'Sin deportes asociados';
    }

    const labels = sportIds
      .map((sportId) => sports.find((sport) => sport.id === sportId)?.name)
      .filter((name): name is string => Boolean(name));

    return labels.length > 0 ? labels.join(', ') : 'Sin deportes asociados';
  }

  formatCoordinates(location: CourtLocation): string {
    return `${location.latitude}, ${location.longitude}`;
  }
}
