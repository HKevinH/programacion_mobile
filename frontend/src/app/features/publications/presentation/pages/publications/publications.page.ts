import { Component, OnDestroy, OnInit } from "@angular/core";
import { Observable, Subject, switchMap, takeUntil } from "rxjs";
import { GeolocationService } from "../../../../../core/services/geolocation.service";
import { AuthState } from "../../../../auth/presentation/state/auth.state";
import { GetSportsUseCase } from "../../../application/use-cases/get-sports.use-case";
import { Court } from "../../../domain/entities/court.entity";
import { Sport } from "../../../domain/entities/sport.entity";
import { CourtDiscoverState } from "../../state/court-discover.state";

@Component({
  selector: "app-publications",
  templateUrl: "./publications.page.html",
  styleUrls: ["./publications.page.scss"],
  standalone: false,
})
export class PublicationsPage implements OnInit, OnDestroy {
  readonly sports$: Observable<Sport[]> = this.getSportsUseCase.execute();
  readonly courts$: Observable<Court[]> = this.courtDiscoverState.courts$;
  readonly isLoading$ = this.courtDiscoverState.isLoading$;
  readonly error$ = this.courtDiscoverState.error$;
  readonly profileHints$ = this.courtDiscoverState.profileHints$;
  readonly personalizationApplied$ = this.courtDiscoverState.personalizationApplied$;

  private readonly destroy$ = new Subject<void>();

  constructor(
    private readonly authState: AuthState,
    private readonly geolocationService: GeolocationService,
    private readonly getSportsUseCase: GetSportsUseCase,
    private readonly courtDiscoverState: CourtDiscoverState,
  ) {}

  ngOnInit(): void {
    const user = this.authState.snapshot.user;
    const shouldSetBaseLocation =
      user?.role === "athlete" && !user.athletePreferences?.baseLocation;

    if (!shouldSetBaseLocation) {
      this.triggerDiscoverLoad();
      return;
    }

    this.geolocationService
      .getCurrentLocation()
      .pipe(
        switchMap((geoResult) => {
          if (!geoResult.location) {
            return this.loadDiscoverCourts();
          }

          return this.authState
            .updateAthletePreferences({
              favoriteSportIds: user?.athletePreferences?.favoriteSportIds ?? [],
              baseLocation: {
                latitude: geoResult.location.latitude,
                longitude: geoResult.location.longitude,
              },
            })
            .pipe(
              takeUntil(this.destroy$),
              switchMap(() => this.loadDiscoverCourts()),
            );
        }),
        takeUntil(this.destroy$),
      )
      .subscribe({
        error: () => this.triggerDiscoverLoad(),
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  trackByCourtId(_index: number, court: Court): string {
    return court.id;
  }

  getPrimaryImage(court: Court): string | null {
    return court.imageUrls.length > 0 ? court.imageUrls[0] : null;
  }

  resolveSportName(court: Court, sports: Sport[]): string {
    const firstSportId = court.sportIds[0];
    if (!firstSportId) {
      return "Sin deporte";
    }

    return sports.find((sport) => sport.id === firstSportId)?.name ?? "Sin deporte";
  }

  resolveLocationLabel(court: Court): string {
    if (typeof court.distanceKm === "number" && court.distanceKm >= 0) {
      return `${court.distanceKm.toFixed(1)} km de ti`;
    }
    return `${court.location.latitude.toFixed(3)}, ${court.location.longitude.toFixed(3)}`;
  }

  private loadDiscoverCourts(): Observable<Court[]> {
    return this.courtDiscoverState.loadDiscoverCourts({
      limit: 20,
      radiusKm: 15,
      sort: "relevance",
    });
  }

  private triggerDiscoverLoad(): void {
    this.loadDiscoverCourts().pipe(takeUntil(this.destroy$)).subscribe();
  }
}
