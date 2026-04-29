import { Injectable } from "@angular/core";
import { BehaviorSubject, finalize } from "rxjs";
import { CourtReservation } from "../../domain/entities/court.entity";
import { GetLandlordReservationsUseCase } from "../../application/use-cases/get-landlord-reservations.use-case";
import { AcceptCourtReservationUseCase } from "../../application/use-cases/accept-court-reservation.use-case";
import { RejectCourtReservationUseCase } from "../../application/use-cases/reject-court-reservation.use-case";

export interface LandlordReservationsStateModel {
  reservations: CourtReservation[];
  loading: boolean;
  error: string | null;
}

const initialState: LandlordReservationsStateModel = {
  reservations: [],
  loading: false,
  error: null,
};

@Injectable()
export class LandlordReservationsState {
  private readonly stateSubject = new BehaviorSubject<LandlordReservationsStateModel>(initialState);
  readonly state$ = this.stateSubject.asObservable();

  constructor(
    private readonly getLandlordReservationsUseCase: GetLandlordReservationsUseCase,
    private readonly acceptCourtReservationUseCase: AcceptCourtReservationUseCase,
    private readonly rejectCourtReservationUseCase: RejectCourtReservationUseCase,
  ) {}

  get snapshot(): LandlordReservationsStateModel {
    return this.stateSubject.value;
  }

  loadReservations(): void {
    this.patchState({ loading: true, error: null });

    this.getLandlordReservationsUseCase
      .execute()
      .pipe(finalize(() => this.patchState({ loading: false })))
      .subscribe({
        next: (reservations) => this.patchState({ reservations }),
        error: (err) => this.patchState({ error: "Error al cargar las reservas" }),
      });
  }

  acceptReservation(reservationId: string): void {
    this.patchState({ loading: true });
    this.acceptCourtReservationUseCase.execute(reservationId)
      .pipe(finalize(() => this.patchState({ loading: false })))
      .subscribe({
        next: () => this.loadReservations(),
        error: () => this.patchState({ error: "Error al aceptar la reserva" })
      });
  }

  rejectReservation(reservationId: string): void {
    this.patchState({ loading: true });
    this.rejectCourtReservationUseCase.execute(reservationId)
      .pipe(finalize(() => this.patchState({ loading: false })))
      .subscribe({
        next: () => this.loadReservations(),
        error: () => this.patchState({ error: "Error al rechazar la reserva" })
      });
  }

  private patchState(patch: Partial<LandlordReservationsStateModel>): void {
    this.stateSubject.next({
      ...this.snapshot,
      ...patch,
    });
  }
}
