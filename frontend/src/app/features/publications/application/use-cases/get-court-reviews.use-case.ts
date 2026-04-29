import { Injectable } from "@angular/core";
import { Observable } from "rxjs";
import { CourtReviewsResult } from "../../domain/entities/court.entity";
import { CourtRepository } from "../../domain/repositories/court.repository";

@Injectable()
export class GetCourtReviewsUseCase {
  constructor(private readonly repository: CourtRepository) {}

  execute(courtId: string): Observable<CourtReviewsResult> {
    return this.repository.getCourtReviews(courtId);
  }
}
