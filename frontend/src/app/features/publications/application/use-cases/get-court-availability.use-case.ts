import { Injectable } from "@angular/core";
import { Observable } from "rxjs";
import { CourtAvailability } from "../../domain/entities/court.entity";
import { CourtRepository } from "../../domain/repositories/court.repository";

@Injectable()
export class GetCourtAvailabilityUseCase {
  constructor(private readonly repository: CourtRepository) {}

  execute(courtId: string, date: string): Observable<CourtAvailability> {
    return this.repository.getAvailability(courtId, date);
  }
}
