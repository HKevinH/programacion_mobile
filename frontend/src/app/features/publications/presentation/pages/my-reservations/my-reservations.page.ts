import { Component, OnDestroy, OnInit } from "@angular/core";
import { Router } from "@angular/router";
import { finalize, Subject, takeUntil } from "rxjs";
import { AuthState } from "../../../../auth/presentation/state/auth.state";
import { GetMyReservationsUseCase } from "../../../application/use-cases/get-my-reservations.use-case";
import { CourtReservation } from "../../../domain/entities/court.entity";

@Component({
  selector: "app-my-reservations",
  templateUrl: "./my-reservations.page.html",
  styleUrls: ["./my-reservations.page.scss"],
  standalone: false,
})
export class MyReservationsPage implements OnInit, OnDestroy {
  readonly isAthlete = this.authState.snapshot.user?.role === "athlete";

  myReservations: CourtReservation[] = [];
  loadingMyReservations = false;
  myReservationsError: string | null = null;

  private readonly destroy$ = new Subject<void>();

  constructor(
    private readonly router: Router,
    private readonly authState: AuthState,
    private readonly getMyReservationsUseCase: GetMyReservationsUseCase,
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
    return reservation.id;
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
