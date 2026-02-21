import { Injectable } from "@angular/core";
import { Observable } from "rxjs";
import { CourtReservation } from "../../domain/entities/court.entity";
import { CourtRepository } from "../../domain/repositories/court.repository";

@Injectable()
export class GetMyReservationsUseCase {
  constructor(private readonly repository: CourtRepository) {}

  execute(courtId?: string): Observable<CourtReservation[]> {
    return this.repository.getMyReservations(courtId);
  }
}
