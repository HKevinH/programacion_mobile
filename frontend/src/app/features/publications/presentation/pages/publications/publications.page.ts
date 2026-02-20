import { Component, ElementRef, OnDestroy, OnInit, ViewChild } from "@angular/core";
import { Observable, Subject, finalize, switchMap, takeUntil } from "rxjs";
import { GeolocationService } from "../../../../../core/services/geolocation.service";
import { AuthState } from "../../../../auth/presentation/state/auth.state";
import { CreateCourtReservationUseCase } from "../../../application/use-cases/create-court-reservation.use-case";
import { GetCourtAvailabilityUseCase } from "../../../application/use-cases/get-court-availability.use-case";
import { GetMyReservationsUseCase } from "../../../application/use-cases/get-my-reservations.use-case";
import { GetSportsUseCase } from "../../../application/use-cases/get-sports.use-case";
import {
  Court,
  CourtAvailability,
  CourtAvailabilitySlot,
  CourtReservation,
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
  @ViewChild("discoverCarousel")
  private discoverCarousel?: ElementRef<HTMLElement>;

  readonly sports$: Observable<Sport[]> = this.getSportsUseCase.execute();
  readonly courts$: Observable<Court[]> = this.courtDiscoverState.courts$;
  readonly isLoading$ = this.courtDiscoverState.isLoading$;
  readonly error$ = this.courtDiscoverState.error$;
  readonly profileHints$ = this.courtDiscoverState.profileHints$;
  readonly personalizationApplied$ = this.courtDiscoverState.personalizationApplied$;
  readonly isAthlete = this.authState.snapshot.user?.role === "athlete";

  myReservations: CourtReservation[] = [];
  loadingMyReservations = false;
  myReservationsError: string | null = null;
  selectedDateByCourt: Record<string, string> = {};
  availabilityByCourt: Record<string, CourtAvailability | undefined> = {};
  reservationMessageByCourt: Record<string, string | undefined> = {};
  loadingAvailabilityByCourt: Record<string, boolean> = {};
  reservingByCourt: Record<string, boolean> = {};
  selectedCourtId: string | null = null;
  expandedCourtId: string | null = null;
  selectedSlotStartByCourt: Record<string, string | undefined> = {};

  private readonly destroy$ = new Subject<void>();

  constructor(
    private readonly authState: AuthState,
    private readonly geolocationService: GeolocationService,
    private readonly getSportsUseCase: GetSportsUseCase,
    private readonly courtDiscoverState: CourtDiscoverState,
    private readonly getCourtAvailabilityUseCase: GetCourtAvailabilityUseCase,
    private readonly createCourtReservationUseCase: CreateCourtReservationUseCase,
    private readonly getMyReservationsUseCase: GetMyReservationsUseCase,
  ) { }

  ngOnInit(): void {
    const user = this.authState.snapshot.user;
    const shouldSetBaseLocation =
      user?.role === "athlete" && !user.athletePreferences?.baseLocation;

    if (!shouldSetBaseLocation) {
      this.triggerDiscoverLoad();
      this.loadMyReservations();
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
        error: () => {
          this.triggerDiscoverLoad();
          this.loadMyReservations();
        },
        complete: () => this.loadMyReservations(),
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
    this.selectedSlotStartByCourt[courtId] = undefined;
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
          this.selectedSlotStartByCourt[courtId] = undefined;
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

  onCourtSelect(court: Court): void {
    if (this.selectedCourtId === court.id) {
      return;
    }
    this.selectedCourtId = court.id;
  }

  onCarouselScroll(event: Event, courts: Court[]): void {
    if (!courts.length) return;

    const carousel = event.target as HTMLElement;
    const firstCard = carousel.firstElementChild as HTMLElement | null;
    const cardWidth = firstCard?.offsetWidth ?? carousel.offsetWidth;
    const index = Math.round(carousel.scrollLeft / cardWidth);

    const boundedIndex = Math.min(
      Math.max(index, 0),
      courts.length - 1
    );

    const activeCourt = courts[boundedIndex];

    if (activeCourt && this.selectedCourtId !== activeCourt.id) {
      this.selectedCourtId = activeCourt.id;
    }
  }

  onDotSelect(index: number, courts: Court[]): void {
    const activeCourt = courts[index];
    if (!activeCourt) {
      return;
    }
    const carousel = this.discoverCarousel?.nativeElement;
    if (carousel) {
      const width = carousel.offsetWidth;
      carousel.scrollTo({
        left: width * index,
        behavior: "smooth",
      });
    }
    this.selectedCourtId = activeCourt.id;
  }

  onViewSchedules(court: Court, event: Event): void {
    event.stopPropagation();
    this.selectedCourtId = court.id;
    if (this.expandedCourtId === court.id) {
      this.expandedCourtId = null;
      return;
    }
    this.expandedCourtId = court.id;
    this.ensureAvailabilityLoaded(court.id);
  }

  isCourtSelected(courtId: string): boolean {
    return this.selectedCourtId === courtId;
  }

  selectedCourt(courts: Court[]): Court | null {
    if (!this.selectedCourtId) {
      return null;
    }
    return courts.find((court) => court.id === this.selectedCourtId) ?? null;
  }

  isScheduleVisible(courtId: string): boolean {
    return this.selectedCourtId === courtId && this.expandedCourtId === courtId;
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

  quickDateOptions(courtId: string): string[] {
    const selected = this.selectedDateByCourt[courtId] ?? this.today();
    const base = new Date(`${selected}T00:00:00`);
    return Array.from({ length: 5 }, (_unused, index) => {
      const nextDate = new Date(base);
      nextDate.setDate(base.getDate() + index);
      const offsetMs = nextDate.getTimezoneOffset() * 60 * 1000;
      return new Date(nextDate.getTime() - offsetMs).toISOString().slice(0, 10);
    });
  }

  formatDatePill(date: string): string {
    return new Intl.DateTimeFormat("es-ES", {
      weekday: "short",
      day: "2-digit",
    }).format(new Date(`${date}T00:00:00`));
  }

  onDatePillSelect(courtId: string, date: string): void {
    if (this.selectedDateByCourt[courtId] === date) {
      return;
    }
    this.onDateChange(courtId, date);
  }

  onSlotSelect(courtId: string, slot: CourtAvailabilitySlot): void {
    if (slot.status !== "AVAILABLE") {
      return;
    }
    this.selectedSlotStartByCourt[courtId] = slot.startAt.toISOString();
    this.reservationMessageByCourt[courtId] = undefined;
  }

  isSlotSelected(courtId: string, slot: CourtAvailabilitySlot): boolean {
    return this.selectedSlotStartByCourt[courtId] === slot.startAt.toISOString();
  }

  reserveSelectedSlot(court: Court): void {
    const selectedStartAt = this.selectedSlotStartByCourt[court.id];
    if (!selectedStartAt) {
      this.reservationMessageByCourt[court.id] = "Selecciona un horario disponible";
      return;
    }
    const selectedSlot = this.getSlots(court.id).find(
      (slot) => slot.startAt.toISOString() === selectedStartAt,
    );
    if (!selectedSlot || selectedSlot.status !== "AVAILABLE") {
      this.reservationMessageByCourt[court.id] = "El horario ya no esta disponible";
      return;
    }
    this.reserveSlot(court, selectedSlot);
  }

  courtAvailabilityIndicator(courtId: string): "available" | "limited" | "unavailable" | "unknown" {
    const slots = this.getSlots(courtId);
    if (slots.length === 0) {
      return "unknown";
    }
    const available = slots.filter((slot) => slot.status === "AVAILABLE").length;
    if (available === 0) {
      return "unavailable";
    }
    if (available <= 3) {
      return "limited";
    }
    return "available";
  }

  availabilityIndicatorLabel(courtId: string): string {
    const indicator = this.courtAvailabilityIndicator(courtId);
    if (indicator === "available") {
      return "Alta disponibilidad";
    }
    if (indicator === "limited") {
      return "Pocos horarios";
    }
    if (indicator === "unavailable") {
      return "Sin horarios disponibles";
    }
    return "Ver disponibilidad";
  }

  availabilityChipLabel(courtId: string): string {
    if (!this.isCourtSelected(courtId)) {
      return "";
    }

    const indicator = this.courtAvailabilityIndicator(courtId);

    if (indicator === "available") return "Disponible";
    if (indicator === "limited") return "Pocos horarios";
    if (indicator === "unavailable") return "Sin disponibilidad";

    return "Ver horarios";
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
          this.selectedSlotStartByCourt[court.id] = undefined;
          this.reservationMessageByCourt[court.id] = "Reserva confirmada";
          this.loadMyReservations();
        },
        error: (error: unknown) => {
          const message = error instanceof Error ? error.message : "No se pudo crear la reserva";
          this.reservationMessageByCourt[court.id] = message;
        },
      });
  }

  reservationStatusLabel(reservation: CourtReservation): string {
    const displayStatus = reservation.displayStatus ?? this.resolveDisplayStatus(reservation);
    if (displayStatus === "confirmed") {
      return "Confirmada";
    }
    if (displayStatus === "pending") {
      return "Pendiente";
    }
    if (displayStatus === "cancelled") {
      return "Cancelada";
    }
    return "Finalizada";
  }

  reservationStatusColor(reservation: CourtReservation): "success" | "warning" | "danger" | "medium" {
    const displayStatus = reservation.displayStatus ?? this.resolveDisplayStatus(reservation);
    if (displayStatus === "confirmed") {
      return "success";
    }
    if (displayStatus === "pending") {
      return "warning";
    }
    if (displayStatus === "cancelled") {
      return "danger";
    }
    return "medium";
  }

  today(): string {
    const now = new Date();
    const offsetMs = now.getTimezoneOffset() * 60 * 1000;
    return new Date(now.getTime() - offsetMs).toISOString().slice(0, 10);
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
      if (courts.length === 0) {
        this.selectedCourtId = null;
        this.expandedCourtId = null;
        return;
      }

      const currentSelectionExists = this.selectedCourtId
        ? courts.some((court) => court.id === this.selectedCourtId)
        : false;

      if (!currentSelectionExists) {
        this.selectedCourtId = courts[0].id;
      }
      if (this.expandedCourtId && !courts.some((court) => court.id === this.expandedCourtId)) {
        this.expandedCourtId = null;
      }
    });
  }

  private ensureAvailabilityLoaded(courtId: string): void {
    if (!this.isAthlete) {
      return;
    }
    const selectedDate = this.selectedDateByCourt[courtId] ?? this.today();
    this.selectedDateByCourt[courtId] = selectedDate;
    const hasAvailability = Boolean(this.availabilityByCourt[courtId]);
    if (hasAvailability) {
      return;
    }
    this.onDateChange(courtId, selectedDate);
  }

  private loadMyReservations(): void {
    if (!this.isAthlete) {
      return;
    }
    this.loadingMyReservations = true;
    this.myReservationsError = null;
    this.getMyReservationsUseCase.execute()
      .pipe(
        finalize(() => {
          this.loadingMyReservations = false;
        }),
        takeUntil(this.destroy$),
      )
      .subscribe({
        next: (reservations) => {
          this.myReservations = reservations;
        },
        error: (error: unknown) => {
          this.myReservationsError = error instanceof Error ? error.message : "No se pudieron cargar tus reservas";
        },
      });
  }

  private resolveDisplayStatus(
    reservation: CourtReservation,
  ): "confirmed" | "pending" | "cancelled" | "finished" {
    if (reservation.status === "cancelled") {
      return "cancelled";
    }
    if (reservation.status === "pending") {
      return "pending";
    }
    if (reservation.status === "expired" || reservation.endAt.getTime() <= Date.now()) {
      return "finished";
    }
    return "confirmed";
  }
}
