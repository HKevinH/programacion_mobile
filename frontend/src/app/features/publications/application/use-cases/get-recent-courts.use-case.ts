import { Injectable } from "@angular/core";
import { Observable } from "rxjs";
import { Court } from "../../domain/entities/court.entity";
import { CourtRepository } from "../../domain/repositories/court.repository";

@Injectable()
export class GetRecentCourtsUseCase {
  constructor(private readonly repository: CourtRepository) {}

  execute(limit: number = 15): Observable<Court[]> {
    return this.repository.getRecent(limit);
  }
}
