import { Injectable } from "@angular/core";
import { BehaviorSubject, finalize } from "rxjs";
import { CourtReservation } from "../../domain/entities/court.entity";
import { GetLandlordReservationsUseCase } from "../../application/use-cases/get-landlord-reservations.use-case";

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

@Injectable({
  providedIn: "root",
})
export class LandlordReservationsState {
  private readonly stateSubject = new BehaviorSubject<LandlordReservationsStateModel>(initialState);
  readonly state$ = this.stateSubject.asObservable();

  constructor(
    private readonly getLandlordReservationsUseCase: GetLandlordReservationsUseCase,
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

  private patchState(patch: Partial<LandlordReservationsStateModel>): void {
    this.stateSubject.next({
      ...this.snapshot,
      ...patch,
    });
  }
}
