import { Injectable } from "@angular/core";
import { Observable } from "rxjs";
import { CourtReservation } from "../../domain/entities/court.entity";
import { CourtRepository } from "../../domain/repositories/court.repository";

@Injectable({
  providedIn: "root",
})
export class AcceptCourtReservationUseCase {
  constructor(private readonly repository: CourtRepository) {}

  execute(reservationId: string): Observable<CourtReservation> {
    return this.repository.acceptReservation(reservationId);
  }
}
