import { Component, OnDestroy, OnInit } from "@angular/core";
import { Router } from "@angular/router";
import { finalize, Subject, takeUntil } from "rxjs";
import { AuthState } from "../../../../auth/presentation/state/auth.state";
import { CreateCourtReviewUseCase } from "../../../application/use-cases/create-court-review.use-case";
import { CancelCourtReservationUseCase } from "../../../application/use-cases/cancel-court-reservation.use-case";
import { GetMyReservationsUseCase } from "../../../application/use-cases/get-my-reservations.use-case";
import { CourtReservation } from "../../../domain/entities/court.entity";
import { UiFeedbackService } from "src/app/core/services/ui-feedback.service";
import { trackById } from "src/app/shared/track-by.utils";

@Component({
  selector: "app-my-reservations",
  templateUrl: "./my-reservations.page.html",
  styleUrls: ["./my-reservations.page.scss"],
  standalone: false,
})
export class MyReservationsPage implements OnInit, OnDestroy {
  readonly isAthlete = this.authState.snapshot.user?.role === "athlete";

  readonly filterTabs = [
    { value: 'all',       label: 'Todas' },
    { value: 'pending',   label: 'Pendientes' },
    { value: 'confirmed', label: 'Confirmadas' },
    { value: 'finished',  label: 'Finalizadas' },
    { value: 'cancelled', label: 'Canceladas' },
  ] as const;

  myReservations: CourtReservation[] = [];
  filteredReservations: CourtReservation[] = [];
  activeFilter: 'all' | 'pending' | 'confirmed' | 'finished' | 'cancelled' = 'all';
  loadingMyReservations = false;
  myReservationsError: string | null = null;
  reviewDraftByReservationId: Record<string, { rating: number; comment: string }> = {};
  reviewSubmittingByReservationId: Record<string, boolean> = {};
  reviewMessageByReservationId: Record<string, string | null> = {};
  cancellingByReservationId: Record<string, boolean> = {};

  private readonly destroy$ = new Subject<void>();

  constructor(
    private readonly router: Router,
    private readonly authState: AuthState,
    private readonly uiFeedback: UiFeedbackService,
    private readonly getMyReservationsUseCase: GetMyReservationsUseCase,
    private readonly createCourtReviewUseCase: CreateCourtReviewUseCase,
    private readonly cancelCourtReservationUseCase: CancelCourtReservationUseCase,
  ) { }

  ngOnInit(): void {
    if (!this.isAthlete) {
      this.router.navigate(["/home/publications"]);
      return;
    }
    this.loadMyReservations();
  }

  ionViewWillEnter(): void {
    if (!this.isAthlete) {
      return;
    }
    this.loadMyReservations();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  goToDiscover(): void {
    this.router.navigate(["/home/publications"]);
  }

  setFilter(filter: 'all' | 'pending' | 'confirmed' | 'finished' | 'cancelled'): void {
    this.activeFilter = filter;
    this.applyFilter();
  }

  countByFilter(filter: string): number {
    if (filter === 'all') return this.myReservations.length;
    return this.myReservations.filter(r =>
      (r.displayStatus ?? this.resolveDisplayStatus(r)) === filter
    ).length;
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

  trackByReservationId(_index: number, reservation: CourtReservation): string {
    return trackById(_index, reservation);
  }

  canReview(reservation: CourtReservation): boolean {
    const isFinished = (reservation.displayStatus ?? this.resolveDisplayStatus(reservation)) === "finished";
    const hasReview = reservation.hasReview ?? false;
    return isFinished && !hasReview;
  }

  canCancel(reservation: CourtReservation): boolean {
    const displayStatus = reservation.displayStatus ?? this.resolveDisplayStatus(reservation);
    if (displayStatus !== "confirmed") {
      return false;
    }

    const minHours = reservation.minCancellationHoursBefore ?? 24;
    const now = new Date();
    const limitDate = new Date(reservation.startAt);
    limitDate.setHours(limitDate.getHours() - minHours);

    return now < limitDate;
  }

  async cancelReservation(reservation: CourtReservation): Promise<void> {
    if (!this.canCancel(reservation)) {
      return;
    }

    await this.uiFeedback.showConfirmAlert({
      header: "Cancelar Reserva",
      message: "¿Estás seguro de que deseas cancelar esta reserva? Esta acción no se puede deshacer.",
      cancelText: "Volver",
      confirmText: "Si, cancelar",
      destructive: true,
      onConfirm: () => {
        this.executeCancel(reservation);
      },
    });
  }

  private executeCancel(reservation: CourtReservation): void {
    this.cancellingByReservationId[reservation.id] = true;

    this.cancelCourtReservationUseCase
      .execute(reservation.id)
      .pipe(
        finalize(() => {
          this.cancellingByReservationId[reservation.id] = false;
        }),
        takeUntil(this.destroy$),
      )
      .subscribe({
        next: (updated) => {
          this.myReservations = this.myReservations.map((item) =>
            item.id === reservation.id ? updated : item,
          );
          this.applyFilter();
        },
        error: (error: unknown) => {
          const message = error instanceof Error ? error.message : "Error al cancelar";
          this.reviewMessageByReservationId[reservation.id] = message;
        },
      });
  }

  getReviewDraft(reservationId: string): { rating: number; comment: string } {
    if (!this.reviewDraftByReservationId[reservationId]) {
      this.reviewDraftByReservationId[reservationId] = { rating: 5, comment: "" };
    }
    return this.reviewDraftByReservationId[reservationId];
  }

  submitReview(reservation: CourtReservation): void {
    if (!this.canReview(reservation)) {
      return;
    }

    const draft = this.getReviewDraft(reservation.id);
    this.reviewSubmittingByReservationId[reservation.id] = true;
    this.reviewMessageByReservationId[reservation.id] = null;

    this.createCourtReviewUseCase.execute(reservation.id, {
      rating: draft.rating,
      comment: draft.comment,
    })
      .pipe(
        finalize(() => {
          this.reviewSubmittingByReservationId[reservation.id] = false;
        }),
        takeUntil(this.destroy$),
      )
      .subscribe({
        next: () => {
          this.showSuccessToast("¡Gracias por tu reseña!");
          delete this.reviewDraftByReservationId[reservation.id];

          this.myReservations = this.myReservations.map((item) =>
            item.id === reservation.id
              ? {
                ...item,
                hasReview: true,
                reviewRating: draft.rating,
                reviewComment: draft.comment.trim() ? draft.comment.trim() : null,
              }
              : item,
          );
          this.applyFilter();
        },
        error: (error: unknown) => {
          this.reviewMessageByReservationId[reservation.id] =
            error instanceof Error ? error.message : "No se pudo enviar la reseña";
        },
      });
  }

  private loadMyReservations(): void {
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
          this.applyFilter();
        },
        error: (error: unknown) => {
          this.myReservationsError = error instanceof Error ? error.message : "No se pudieron cargar tus reservas";
        },
      });
  }

  private applyFilter(): void {
    if (this.activeFilter === 'all') {
      this.filteredReservations = this.myReservations;
      return;
    }
    this.filteredReservations = this.myReservations.filter(r =>
      (r.displayStatus ?? this.resolveDisplayStatus(r)) === this.activeFilter
    );
  }

  private resolveDisplayStatus(
    reservation: CourtReservation,
  ): "confirmed" | "pending" | "cancelled" | "finished" {
    if (reservation.status === "cancelled" || reservation.status === "rejected") {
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

  private async showSuccessToast(message: string): Promise<void> {
    await this.uiFeedback.showToast(message, "success", "bottom", 3000);
  }
}
