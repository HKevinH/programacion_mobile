import { Component, OnDestroy, OnInit } from "@angular/core";
import { Observable, Subject, finalize, switchMap, takeUntil } from "rxjs";
import { GeolocationService } from "../../../../../core/services/geolocation.service";
import { AuthState } from "../../../../auth/presentation/state/auth.state";
import { CreateCourtReservationUseCase } from "../../../application/use-cases/create-court-reservation.use-case";
import { GetCourtAvailabilityUseCase } from "../../../application/use-cases/get-court-availability.use-case";
import { GetSportsUseCase } from "../../../application/use-cases/get-sports.use-case";
import {
  Court,
  CourtAvailability,
  CourtAvailabilitySlot,
} from "../../../domain/entities/court.entity";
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
  readonly isAthlete = this.authState.snapshot.user?.role === "athlete";

  selectedDateByCourt: Record<string, string> = {};
  availabilityByCourt: Record<string, CourtAvailability | undefined> = {};
  reservationMessageByCourt: Record<string, string | undefined> = {};
  loadingAvailabilityByCourt: Record<string, boolean> = {};
  reservingByCourt: Record<string, boolean> = {};

  private readonly destroy$ = new Subject<void>();

  constructor(
    private readonly authState: AuthState,
    private readonly geolocationService: GeolocationService,
    private readonly getSportsUseCase: GetSportsUseCase,
    private readonly courtDiscoverState: CourtDiscoverState,
    private readonly getCourtAvailabilityUseCase: GetCourtAvailabilityUseCase,
    private readonly createCourtReservationUseCase: CreateCourtReservationUseCase,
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

  onDateChange(courtId: string, value: string | null | undefined): void {
    if (!value) {
      return;
    }
    this.selectedDateByCourt[courtId] = value;
    this.loadingAvailabilityByCourt[courtId] = true;
    this.reservationMessageByCourt[courtId] = undefined;
    this.getCourtAvailabilityUseCase.execute(courtId, value)
      .pipe(
        finalize(() => {
          this.loadingAvailabilityByCourt[courtId] = false;
        }),
        takeUntil(this.destroy$),
      )
      .subscribe({
        next: (availability) => {
          this.availabilityByCourt[courtId] = availability;
        },
        error: (error: unknown) => {
          const message = error instanceof Error ? error.message : "No se pudo cargar disponibilidad";
          this.reservationMessageByCourt[courtId] = message;
        },
      });
  }

  getSlots(courtId: string): CourtAvailabilitySlot[] {
    return this.availabilityByCourt[courtId]?.slots ?? [];
  }

  slotClass(slot: CourtAvailabilitySlot): string {
    if (slot.status === "AVAILABLE") {
      return "slot slot--available";
    }
    if (slot.status === "OCCUPIED") {
      return "slot slot--occupied";
    }
    return "slot slot--disabled";
  }

  formatSlot(slot: CourtAvailabilitySlot): string {
    return `${slot.startAt.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })} - ${slot.endAt.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`;
  }

  reserveSlot(court: Court, slot: CourtAvailabilitySlot): void {
    if (slot.status !== "AVAILABLE") {
      return;
    }
    this.reservingByCourt[court.id] = true;
    this.reservationMessageByCourt[court.id] = undefined;
    this.createCourtReservationUseCase.execute(court.id, {
      startAt: slot.startAt.toISOString(),
      endAt: slot.endAt.toISOString(),
    })
      .pipe(
        finalize(() => {
          this.reservingByCourt[court.id] = false;
        }),
        switchMap(() => this.getCourtAvailabilityUseCase.execute(court.id, this.selectedDateByCourt[court.id])),
        takeUntil(this.destroy$),
      )
      .subscribe({
        next: (availability) => {
          this.availabilityByCourt[court.id] = availability;
          this.reservationMessageByCourt[court.id] = "Reserva confirmada";
        },
        error: (error: unknown) => {
          const message = error instanceof Error ? error.message : "No se pudo crear la reserva";
          this.reservationMessageByCourt[court.id] = message;
        },
      });
  }

  today(): string {
    return new Date().toISOString().slice(0, 10);
  }

  private loadDiscoverCourts(): Observable<Court[]> {
    return this.courtDiscoverState.loadDiscoverCourts({
      limit: 20,
      radiusKm: 15,
      sort: "relevance",
    });
  }

  private triggerDiscoverLoad(): void {
    this.loadDiscoverCourts().pipe(takeUntil(this.destroy$)).subscribe((courts) => {
      if (!this.isAthlete) {
        return;
      }
      const defaultDate = this.today();
      for (const court of courts) {
        if (!this.selectedDateByCourt[court.id]) {
          this.onDateChange(court.id, defaultDate);
        }
      }
    });
  }
}
