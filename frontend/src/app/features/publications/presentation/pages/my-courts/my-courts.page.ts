import { Component, OnDestroy, OnInit } from "@angular/core";
import { Observable, Subject, finalize, takeUntil } from "rxjs";
import {
  Court,
  CourtAvailabilityDayRule,
  CourtUsageMetrics,
  CourtReviewsResult,
} from "../../../domain/entities/court.entity";
import { GetCourtUsageMetricsUseCase } from "../../../application/use-cases/get-court-usage-metrics.use-case";
import { GetCourtReviewsUseCase } from "../../../application/use-cases/get-court-reviews.use-case";
import { Sport } from "../../../domain/entities/sport.entity";
import { UpdateCourtAvailabilityUseCase } from "../../../application/use-cases/update-court-availability.use-case";
import { GetCourtAvailabilityConfigUseCase } from "../../../application/use-cases/get-court-availability-config.use-case";
import { GetSportsUseCase } from "../../../application/use-cases/get-sports.use-case";
import { GetCourtServicesUseCase } from "../../../application/use-cases/court-services.use-cases";
import { CourtManagementState } from "../../state/court-management.state";
import { CourtService } from "../../../domain/entities/court-service.entity";
import { CourtFormComponent, CourtFormValue } from "../../components/court-form/court-form.component";
import { ViewChild } from "@angular/core";

@Component({
  selector: "app-my-courts",
  templateUrl: "./my-courts.page.html",
  styleUrls: ["./my-courts.page.scss"],
  standalone: false,
})
export class MyCourtsPage implements OnInit, OnDestroy {
  @ViewChild(CourtFormComponent) private courtForm?: CourtFormComponent;

  readonly courts$: Observable<Court[]> = this.courtManagementState.courts$;
  readonly sports$: Observable<Sport[]> = this.getSportsUseCase.execute();
  readonly services$: Observable<CourtService[]> = this.getCourtServicesUseCase.execute();
  readonly isLoading$ = this.courtManagementState.isLoading$;
  readonly error$ = this.courtManagementState.error$;
  readonly weekdays = [
    { dayOfWeek: 0, label: "Domingo", shortLabel: "Dom" },
    { dayOfWeek: 1, label: "Lunes", shortLabel: "Lun" },
    { dayOfWeek: 2, label: "Martes", shortLabel: "Mar" },
    { dayOfWeek: 3, label: "Miercoles", shortLabel: "Mie" },
    { dayOfWeek: 4, label: "Jueves", shortLabel: "Jue" },
    { dayOfWeek: 5, label: "Viernes", shortLabel: "Vie" },
    { dayOfWeek: 6, label: "Sabado", shortLabel: "Sab" },
  ];
  availabilityRulesByCourt: Record<string, CourtAvailabilityDayRule[]> = {};
  metricsByCourt: Record<string, CourtUsageMetrics | undefined> = {};
  metricsRangeByCourt: Record<string, "week" | "month"> = {};
  loadingByCourt: Record<string, boolean> = {};
  messageByCourt: Record<string, string | undefined> = {};
  collapsedDetailsByCourt: Record<string, boolean> = {};
  configsByCourt: Record<string, {
    slotDurationMinutes: number;
    minReservationDurationMinutes: number;
    minCancellationHoursBefore: number;
    timezone: string;
  }> = {};
  selectedCourtForModal: Court | null = null;
  courtModalMode: "details" | "config" | "edit" = "details";
  isCourtModalOpen = false;

  reviewsByCourt: Record<string, CourtReviewsResult | undefined> = {};
  loadingReviewsByCourt: Record<string, boolean> = {};
  isReviewsModalOpen = false;
  reviewsModalCourtId: string | null = null;

  private readonly destroy$ = new Subject<void>();

  constructor(
    private readonly courtManagementState: CourtManagementState,
    private readonly getSportsUseCase: GetSportsUseCase,
    private readonly getCourtServicesUseCase: GetCourtServicesUseCase,
    private readonly updateCourtAvailabilityUseCase: UpdateCourtAvailabilityUseCase,
    private readonly getCourtAvailabilityConfigUseCase: GetCourtAvailabilityConfigUseCase,
    private readonly getCourtUsageMetricsUseCase: GetCourtUsageMetricsUseCase,
    private readonly getCourtReviewsUseCase: GetCourtReviewsUseCase,
  ) {}

  ngOnInit(): void {
    this.courtManagementState.loadMyCourts().pipe(takeUntil(this.destroy$)).subscribe();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  trackByCourtId(_index: number, court: Court): string {
    return court.id;
  }

  resolveSportNames(sportIds: string[], sports: Sport[]): string {
    if (!sportIds.length || !sports.length) {
      return "Sin deportes asociados";
    }

    const labels = sportIds
      .map((sportId) => sports.find((sport) => sport.id === sportId)?.name)
      .filter((name): name is string => Boolean(name));

    return labels.length > 0 ? labels.join(", ") : "Sin deportes asociados";
  }

  resolveServiceNames(serviceIds: string[] | undefined, services: CourtService[]): string {
    if (!serviceIds || !serviceIds.length || !services.length) {
      return "Sin servicios adicionales";
    }

    const labels = serviceIds
      .map((serviceId) => services.find((service) => service.id === serviceId)?.name)
      .filter((name): name is string => Boolean(name));

    return labels.length > 0 ? labels.join(", ") : "Sin servicios adicionales";
  }

  getCourtRules(courtId: string): CourtAvailabilityDayRule[] {
    if (!this.availabilityRulesByCourt[courtId]) {
      this.availabilityRulesByCourt[courtId] = this.weekdays.map(({ dayOfWeek }) => ({
        dayOfWeek,
        isEnabled: false,
        windows: [],
      }));
    }
    return this.availabilityRulesByCourt[courtId];
  }

  getCourtConfig(courtId: string) {
    if (!this.configsByCourt[courtId]) {
        this.configsByCourt[courtId] = {
            slotDurationMinutes: 60,
            minReservationDurationMinutes: 60,
            minCancellationHoursBefore: 24,
            timezone: "America/Bogota",
        };
    }
    return this.configsByCourt[courtId];
  }

  toggleDay(courtId: string, dayOfWeek: number, enabled: boolean): void {
    this.availabilityRulesByCourt[courtId] = this.getCourtRules(courtId).map((rule) => {
      if (rule.dayOfWeek !== dayOfWeek) {
        return rule;
      }
      return {
        ...rule,
        isEnabled: enabled,
        windows: enabled
          ? rule.windows.length > 0
            ? rule.windows
            : [{ startTime: "08:00", endTime: "09:00" }]
          : [],
      };
    });
  }

  getDayRule(courtId: string, dayOfWeek: number): CourtAvailabilityDayRule {
    return (
      this.getCourtRules(courtId).find((rule) => rule.dayOfWeek === dayOfWeek) ?? {
        dayOfWeek,
        isEnabled: false,
        windows: [],
      }
    );
  }

  isDayEnabled(courtId: string, dayOfWeek: number): boolean {
    return this.getDayRule(courtId, dayOfWeek).isEnabled;
  }

  getDayWindowValue(
    courtId: string,
    dayOfWeek: number,
    field: "startTime" | "endTime",
  ): string {
    const fallback = field === "startTime" ? "08:00" : "09:00";
    const window = this.getDayRule(courtId, dayOfWeek).windows[0];
    return window?.[field] ?? fallback;
  }

  updateWindow(courtId: string, dayOfWeek: number, field: "startTime" | "endTime", value: string): void {
    this.availabilityRulesByCourt[courtId] = this.getCourtRules(courtId).map((rule) => {
      if (rule.dayOfWeek !== dayOfWeek || !rule.isEnabled) {
        return rule;
      }
      const currentWindow = rule.windows[0] ?? { startTime: "08:00", endTime: "09:00" };
      return {
        ...rule,
        windows: [{ ...currentWindow, [field]: value }],
      };
    });
  }

  saveAvailability(court: Court): void {
    this.loadingByCourt[court.id] = true;
    this.messageByCourt[court.id] = undefined;
    const config = this.getCourtConfig(court.id);
    this.updateCourtAvailabilityUseCase.execute(court.id, {
      slotDurationMinutes: config.slotDurationMinutes,
      minReservationDurationMinutes: config.minReservationDurationMinutes,
      minCancellationHoursBefore: config.minCancellationHoursBefore,
      timezone: config.timezone,
      weeklyRules: this.getCourtRules(court.id),
    }).pipe(
      finalize(() => {
        this.loadingByCourt[court.id] = false;
      }),
      takeUntil(this.destroy$),
    ).subscribe({
      next: () => {
        this.messageByCourt[court.id] = "Disponibilidad actualizada";
      },
      error: (error: unknown) => {
        this.messageByCourt[court.id] = error instanceof Error ? error.message : "Error al actualizar";
      },
    });
  }

  loadMetrics(court: Court, groupBy: "week" | "month"): void {
    this.metricsRangeByCourt[court.id] = groupBy;
    this.loadingByCourt[court.id] = true;
    this.messageByCourt[court.id] = undefined;
    const to = new Date();
    const from = new Date();
    from.setDate(groupBy === "week" ? to.getDate() - 7 : to.getDate() - 30);
    const fromIso = from.toISOString().slice(0, 10);
    const toIso = to.toISOString().slice(0, 10);

    this.getCourtUsageMetricsUseCase.execute(court.id, {
      from: fromIso,
      to: toIso,
      groupBy,
    }).pipe(
      finalize(() => {
        this.loadingByCourt[court.id] = false;
      }),
      takeUntil(this.destroy$),
    ).subscribe({
      next: (metrics) => {
        this.metricsByCourt[court.id] = metrics;
      },
      error: (error: unknown) => {
        this.messageByCourt[court.id] = error instanceof Error ? error.message : "Error al cargar metricas";
      },
    });
  }

  isCourtActive(court: Court): boolean {
    return court.isActive;
  }

  metricRange(courtId: string): "week" | "month" {
    return this.metricsRangeByCourt[courtId] ?? "week";
  }

  selectMetricRange(court: Court, groupBy: "week" | "month"): void {
    if (this.metricRange(court.id) === groupBy && this.metricsByCourt[court.id]) {
      return;
    }
    this.loadMetrics(court, groupBy);
  }

  estimatedRevenue(court: Court, metrics: CourtUsageMetrics): number {
    return court.rentalPrice * metrics.totalHoursBooked;
  }

  toggleCourtDetails(courtId: string): void {
    const isExpanding = this.isCourtDetailsCollapsed(courtId);
    this.collapsedDetailsByCourt[courtId] = !this.isCourtDetailsCollapsed(courtId);

    if (isExpanding) {
        this.loadCourtAvailabilityConfig(courtId);
        this.loadCourtReviews(courtId);
    }
  }

  private loadCourtReviews(courtId: string): void {
    if (this.reviewsByCourt[courtId]) {
      return;
    }
    this.loadingReviewsByCourt[courtId] = true;
    this.getCourtReviewsUseCase.execute(courtId).pipe(
      finalize(() => this.loadingReviewsByCourt[courtId] = false),
      takeUntil(this.destroy$)
    ).subscribe({
      next: (result) => {
        this.reviewsByCourt[courtId] = result;
      },
      error: (err) => {
        console.error('Error loading reviews', err);
      }
    });
  }

  private loadCourtAvailabilityConfig(courtId: string): void {
    this.loadingByCourt[courtId] = true;
    this.getCourtAvailabilityConfigUseCase.execute(courtId).pipe(
        finalize(() => this.loadingByCourt[courtId] = false),
        takeUntil(this.destroy$)
    ).subscribe({
        next: (config) => {
            this.availabilityRulesByCourt[courtId] = config.weeklyRules;
            this.configsByCourt[courtId] = {
                slotDurationMinutes: config.slotDurationMinutes,
                minReservationDurationMinutes: config.minReservationDurationMinutes,
                minCancellationHoursBefore: config.minCancellationHoursBefore,
                timezone: config.timezone,
            };
        },
        error: (err) => {
            console.error('Error loading config', err);
        }
    });
  }

  isCourtDetailsCollapsed(courtId: string): boolean {
    return this.collapsedDetailsByCourt[courtId] ?? true;
  }

  openCourtModal(court: Court, mode: "details" | "config" | "edit" = "details"): void {
    this.selectedCourtForModal = court;
    this.courtModalMode = mode;
    this.isCourtModalOpen = true;

    if (mode === "edit" && this.courtForm) {
      setTimeout(() => {
        this.courtForm?.form.patchValue({
          name: court.name,
          description: court.description,
          latitude: court.location.latitude,
          longitude: court.location.longitude,
          sportIds: court.sportIds,
          serviceIds: court.serviceIds ?? [],
          rentalPrice: court.rentalPrice,
          allowsOnlinePayment: court.allowsOnlinePayment
        });
      }, 100);
    }
  }

  closeCourtModal(): void {
    this.isCourtModalOpen = false;
  }

  onCourtModalOpenChange(isOpen: boolean): void {
    this.isCourtModalOpen = isOpen;
    if (!isOpen) {
      this.selectedCourtForModal = null;
    }
  }

  onCourtModalDismissed(): void {
    this.isCourtModalOpen = false;
    this.selectedCourtForModal = null;
  }

  openReviewsModal(courtId: string): void {
    this.reviewsModalCourtId = courtId;
    this.isReviewsModalOpen = true;
  }

  closeReviewsModal(): void {
    this.isReviewsModalOpen = false;
    this.reviewsModalCourtId = null;
  }

  ensureCourtDetailsVisible(courtId: string): void {
    this.collapsedDetailsByCourt[courtId] = false;
  }

  activeDaysCount(courtId: string): number {
    return this.getCourtRules(courtId).filter((rule) => rule.isEnabled).length;
  }

  formatTimeTo12h(time: string): string {
    if (!time) return "";
    const [hours, minutes] = time.split(":").map(Number);
    const period = hours >= 12 ? "PM" : "AM";
    const hours12 = hours % 12 || 12;
    return `${hours12}:${minutes.toString().padStart(2, "0")} ${period}`;
  }

  updateCourt(payload: CourtFormValue): void {
    if (!this.selectedCourtForModal) return;
    
    this.courtManagementState.updateCourt({
      id: this.selectedCourtForModal.id,
      name: payload.name,
      description: payload.description,
      location: payload.location,
      sportIds: payload.sportIds,
      serviceIds: payload.serviceIds,
      rentalPrice: payload.rentalPrice,
      allowsOnlinePayment: payload.allowsOnlinePayment,
      images: payload.images.length > 0 ? payload.images : undefined
    }).pipe(takeUntil(this.destroy$)).subscribe({
      next: () => {
        this.closeCourtModal();
      }
    });
  }
}
