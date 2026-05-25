import { Component, ElementRef, OnDestroy, OnInit, ViewChild } from "@angular/core";
import { Platform } from "@ionic/angular";
import { Observable, Subject, finalize, switchMap, takeUntil } from "rxjs";
import { GeolocationService } from "../../../../../core/services/geolocation.service";
import { AuthState } from "../../../../auth/presentation/state/auth.state";
import { AskCourtRecommendationsUseCase } from "../../../application/use-cases/ask-court-recommendations.use-case";
import { CreateCourtReservationUseCase } from "../../../application/use-cases/create-court-reservation.use-case";
import { GetCourtAvailabilityUseCase } from "../../../application/use-cases/get-court-availability.use-case";
import { GetSportsUseCase } from "../../../application/use-cases/get-sports.use-case";
import {
  Court,
  CourtAvailability,
  CourtAvailabilitySlot,
  CourtReviewsResult,
} from "../../../domain/entities/court.entity";
import { GetCourtReviewsUseCase } from "../../../application/use-cases/get-court-reviews.use-case";
import { Sport } from "../../../domain/entities/sport.entity";
import { CourtService } from "../../../domain/entities/court-service.entity";
import { GetCourtServicesUseCase } from "../../../application/use-cases/court-services.use-cases";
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
  readonly services$: Observable<CourtService[]> = this.getCourtServicesUseCase.execute();
  readonly courts$: Observable<Court[]> = this.courtDiscoverState.courts$;
  readonly isLoading$ = this.courtDiscoverState.isLoading$;
  readonly error$ = this.courtDiscoverState.error$;
  readonly profileHints$ = this.courtDiscoverState.profileHints$;
  readonly personalizationApplied$ = this.courtDiscoverState.personalizationApplied$;
  get isAthlete(): boolean {
    return this.authState.snapshot.user?.role === "athlete";
  }
  get isLandlord(): boolean {
    return this.authState.snapshot.user?.role === "court_landlord";
  }

  selectedDateByCourt: Record<string, string> = {};
  displayedCalendarMonthByCourt: Record<string, string> = {};
  openCalendarCourtId: string | null = null;
  readonly calendarWeekdays = ["L", "M", "M", "J", "V", "S", "D"];
  availabilityByCourt: Record<string, CourtAvailability | undefined> = {};
  reservationMessageByCourt: Record<string, string | undefined> = {};
  loadingAvailabilityByCourt: Record<string, boolean> = {};
  reservingByCourt: Record<string, boolean> = {};
  selectedCourtId: string | null = null;
  expandedCourtId: string | null = null;
  selectedSlotStartByCourt: Record<string, string | undefined> = {};
  isRecommendationModalOpen = false;
  isRecommendationLoading = false;
  recommendationPrompt = "";
  recommendationAnswer = "";
  recommendationProvider: "gemini" | "openrouter" | "none" | null = null;
  recommendedCourtIds = new Set<string>();
  recommendedCourts: Court[] = [];

  isReviewModalOpen = false;
  loadingReviews = false;
  reviewModalCourt: Court | null = null;
  reviewModalData: CourtReviewsResult | null = null;

  isFilterModalOpen = false;
  filterSportId: string | undefined = undefined;
  filterRadiusKm = 15;
  filterMaxPrice: number | undefined = undefined;

  private readonly destroy$ = new Subject<void>();

  constructor(
    private readonly platform: Platform,
    private readonly authState: AuthState,
    private readonly geolocationService: GeolocationService,
    private readonly getSportsUseCase: GetSportsUseCase,
    private readonly askCourtRecommendationsUseCase: AskCourtRecommendationsUseCase,
    private readonly courtDiscoverState: CourtDiscoverState,
    private readonly getCourtAvailabilityUseCase: GetCourtAvailabilityUseCase,
    private readonly createCourtReservationUseCase: CreateCourtReservationUseCase,
    private readonly getCourtReviewsUseCase: GetCourtReviewsUseCase,
    private readonly getCourtServicesUseCase: GetCourtServicesUseCase,
  ) { }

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
        error: () => {
          this.triggerDiscoverLoad();
        },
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

  resolveServiceNames(serviceIds: string[] | undefined, services: CourtService[]): { name: string; iconKey: string }[] {
    if (!serviceIds || !serviceIds.length || !services.length) {
      return [];
    }

    return serviceIds
      .map((serviceId) => services.find((s) => s.id === serviceId))
      .filter((s): s is CourtService => Boolean(s))
      .map(s => ({ name: s.name, iconKey: s.iconKey }));
  }

  resolveLocationLabel(court: Court): string {
    if (typeof court.distanceKm === "number" && court.distanceKm >= 0) {
      return `${court.distanceKm.toFixed(1)} km de ti`;
    }
    return `${court.location.latitude.toFixed(3)}, ${court.location.longitude.toFixed(3)}`;
  }

  hasReviewScore(court: Court): boolean {
    return typeof court.reviewScore === "number" && court.reviewScore > 0;
  }

  reviewBadge(court: Court): string {
    if (!this.hasReviewScore(court)) {
      return "Sin reseñas";
    }
    return `${court.reviewScore?.toFixed(1)} (${court.reviewCount ?? 0})`;
  }

  onDateChange(courtId: string, value: string | null | undefined): void {
    if (!value) {
      return;
    }
    this.selectedDateByCourt[courtId] = value;
    this.displayedCalendarMonthByCourt[courtId] = value.slice(0, 7);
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
    const slots = this.availabilityByCourt[courtId]?.slots ?? [];
    return slots.filter((slot: CourtAvailabilitySlot) => slot.status !== "DISABLED");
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
      this.openCalendarCourtId = null;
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
    const todayStr = this.today();
    const selected = this.selectedDateByCourt[courtId] ?? todayStr;
    const todayDate = new Date(`${todayStr}T00:00:00`);
    const selectedDate = new Date(`${selected}T00:00:00`);

    // Calcular la diferencia en días para extender la lista si es necesario
    const diffMs = selectedDate.getTime() - todayDate.getTime();
    const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

    // Mostramos al menos 7 días desde hoy, o hasta 4 días después del seleccionado
    // Esto permite que el usuario "avance" en la lista al seleccionar los últimos días
    const count = Math.min(30, Math.max(7, diffDays + 8));

    return Array.from({ length: count }, (_unused, index) => {
      const nextDate = new Date(todayDate);
      nextDate.setDate(todayDate.getDate() + index);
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

  toggleCalendar(courtId: string): void {
    if (this.openCalendarCourtId === courtId) {
      this.openCalendarCourtId = null;
      return;
    }

    this.displayedCalendarMonthByCourt[courtId] =
      (this.selectedDateByCourt[courtId] ?? this.today()).slice(0, 7);
    this.openCalendarCourtId = courtId;
  }

  isCalendarOpen(courtId: string): boolean {
    return this.openCalendarCourtId === courtId;
  }

  selectedDateLabel(courtId: string): string {
    const selectedDate = this.selectedDateByCourt[courtId] ?? this.today();
    return new Intl.DateTimeFormat("es-CO", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(new Date(`${selectedDate}T00:00:00`));
  }

  calendarMonthLabel(courtId: string): string {
    const month = this.calendarMonth(courtId);
    return new Intl.DateTimeFormat("es-CO", {
      month: "long",
      year: "numeric",
    }).format(new Date(`${month}-01T00:00:00`));
  }

  calendarDays(courtId: string): Array<string | null> {
    const [year, month] = this.calendarMonth(courtId).split("-").map(Number);
    const firstDay = new Date(year, month - 1, 1);
    const leadingDays = (firstDay.getDay() + 6) % 7;
    const daysInMonth = new Date(year, month, 0).getDate();
    const days: Array<string | null> = Array.from({ length: leadingDays }, () => null);

    for (let day = 1; day <= daysInMonth; day += 1) {
      days.push(this.toDateValue(new Date(year, month - 1, day)));
    }

    return days;
  }

  changeCalendarMonth(courtId: string, offset: number): void {
    const [year, month] = this.calendarMonth(courtId).split("-").map(Number);
    const nextMonth = new Date(year, month - 1 + offset, 1);
    const nextValue = this.toDateValue(nextMonth).slice(0, 7);

    if (nextValue < this.today().slice(0, 7)) {
      return;
    }

    this.displayedCalendarMonthByCourt[courtId] = nextValue;
  }

  canGoToPreviousMonth(courtId: string): boolean {
    return this.calendarMonth(courtId) > this.today().slice(0, 7);
  }

  isCalendarDateSelected(courtId: string, date: string): boolean {
    return (this.selectedDateByCourt[courtId] ?? this.today()) === date;
  }

  isPastDate(date: string): boolean {
    return date < this.today();
  }

  onCalendarDateSelect(courtId: string, date: string): void {
    if (this.isPastDate(date)) {
      return;
    }

    this.openCalendarCourtId = null;
    if (this.selectedDateByCourt[courtId] !== date) {
      this.onDateChange(courtId, date);
    }
  }

  onDatePillSelect(courtId: string, date: string): void {
    this.openCalendarCourtId = null;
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
      this.reservationMessageByCourt[court.id] = "El horario ya no está disponible";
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
        },
        error: (error: unknown) => {
          const message = error instanceof Error ? error.message : "No se pudo crear la reserva";
          this.reservationMessageByCourt[court.id] = message;
        },
      });
  }

  today(): string {
    const now = new Date();
    const offsetMs = now.getTimezoneOffset() * 60 * 1000;
    return new Date(now.getTime() - offsetMs).toISOString().slice(0, 10);
  }

  private loadDiscoverCourts(): Observable<Court[]> {
    const sportId = !this.filterSportId || this.filterSportId === 'undefined' || this.filterSportId === 'null'
      ? undefined
      : this.filterSportId;

    return this.courtDiscoverState.loadDiscoverCourts({
      limit: 20,
      radiusKm: this.filterRadiusKm,
      sort: "relevance",
      useAI: false,
      sportId: sportId,
      maxPrice: this.filterMaxPrice,
    });
  }

  openFilters(): void {
    this.isFilterModalOpen = true;
  }

  closeFilters(): void {
    this.isFilterModalOpen = false;
  }

  applyFilters(): void {
    this.isFilterModalOpen = false;
    this.triggerDiscoverLoad();
  }

  resetFilters(): void {
    this.filterSportId = undefined;
    this.filterRadiusKm = 15;
    this.filterMaxPrice = undefined;
    this.applyFilters();
  }

  openRecommendationAssistant(): void {
    this.isRecommendationModalOpen = true;
    this.isRecommendationLoading = false;
    this.recommendationAnswer = "";
    this.recommendationProvider = null;
    this.recommendedCourts = [];
  }

  closeRecommendationAssistant(): void {
    this.isRecommendationModalOpen = false;
    this.isRecommendationLoading = false;
    this.recommendationPrompt = "";
    this.recommendationAnswer = "";
    this.recommendationProvider = null;
    this.recommendedCourtIds.clear();
    this.recommendedCourts = [];
  }

  selectRecommendedCourt(court: Court): void {
    this.courtDiscoverState.setRecommendedCourts(this.recommendedCourts);
    this.recommendedCourtIds = new Set(this.recommendedCourts.map(c => c.id));
    this.selectedCourtId = court.id;
    this.isRecommendationModalOpen = false;
  }

  askForRecommendations(): void {
    const prompt = this.recommendationPrompt.trim();
    if (prompt.length < 3) {
      this.recommendationAnswer = "Cuéntame más. Ejemplo: canchas cerca y baratas para fútbol.";
      return;
    }

    this.isRecommendationLoading = true;
    this.recommendationAnswer = "";
    this.recommendationProvider = null;
    this.recommendedCourtIds.clear();

    this.askCourtRecommendationsUseCase
      .execute({
        prompt,
        limit: 3,
        radiusKm: this.authState.snapshot.user?.athletePreferences?.preferredRadiusKm ?? 15,
      })
      .pipe(
        finalize(() => {
          this.isRecommendationLoading = false;
        }),
        takeUntil(this.destroy$),
      )
      .subscribe({
        next: (result) => {
          this.recommendationAnswer = result.message;
          this.recommendationProvider = result.provider;
          this.recommendedCourts = result.courts;
          this.recommendedCourtIds = new Set(result.courts.map((court) => court.id));
        },
        error: (error: unknown) => {
          this.recommendationProvider = null;
          this.recommendationAnswer =
            error instanceof Error
              ? error.message
              : "No se pudo consultar recomendaciones con IA.";
        },
      });
  }
  isRecommendedCourt(courtId: string): boolean {
    return this.recommendedCourtIds.has(courtId);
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

  openReviewsModal(court: Court): void {
    this.reviewModalCourt = court;
    this.isReviewModalOpen = true;
    this.loadingReviews = true;
    this.reviewModalData = null;

    this.getCourtReviewsUseCase.execute(court.id)
      .pipe(
        finalize(() => this.loadingReviews = false),
        takeUntil(this.destroy$)
      )
      .subscribe({
        next: (data) => {
          this.reviewModalData = data;
        },
        error: (err) => {
          console.error('Error fetching reviews:', err);
          this.reviewModalData = {
            reviews: [],
            averageRating: court.reviewScore ?? null,
            reviewCount: court.reviewCount ?? 0
          };
        }
      });
  }

  closeReviewsModal(): void {
    this.isReviewModalOpen = false;
    this.reviewModalCourt = null;
    this.reviewModalData = null;
  }

  private ensureAvailabilityLoaded(courtId: string): void {
    const selectedDate = this.selectedDateByCourt[courtId] ?? this.today();
    this.selectedDateByCourt[courtId] = selectedDate;
    const hasAvailability = Boolean(this.availabilityByCourt[courtId]);
    if (hasAvailability) {
      return;
    }
    this.onDateChange(courtId, selectedDate);
  }

  private calendarMonth(courtId: string): string {
    return this.displayedCalendarMonthByCourt[courtId]
      ?? (this.selectedDateByCourt[courtId] ?? this.today()).slice(0, 7);
  }

  private toDateValue(date: Date): string {
    const offsetMs = date.getTimezoneOffset() * 60 * 1000;
    return new Date(date.getTime() - offsetMs).toISOString().slice(0, 10);
  }

  openMaps(court: Court): void {
    const { latitude, longitude } = court.location;
    let url = '';

    if (this.platform.is('ios')) {
      url = `maps://?q=${latitude},${longitude}`;
    } else {
      url = `https://maps.google.com/?q=${latitude},${longitude}`;
    }

    window.open(url, '_system');
  }
}
