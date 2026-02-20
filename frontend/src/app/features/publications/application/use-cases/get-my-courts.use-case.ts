import { Injectable } from "@angular/core";
import { Observable } from "rxjs";
import { Court } from "../../domain/entities/court.entity";
import { CourtRepository } from "../../domain/repositories/court.repository";

@Injectable()
export class GetMyCourtsUseCase {
  constructor(private readonly repository: CourtRepository) {}

  execute(): Observable<Court[]> {
    return this.repository.getMyCourts();
  }
}
