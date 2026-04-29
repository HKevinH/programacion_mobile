import { Injectable } from "@angular/core";
import { Observable } from "rxjs";
import { CourtReview } from "../../domain/entities/court.entity";
import { CourtRepository } from "../../domain/repositories/court.repository";

@Injectable()
export class CreateCourtReviewUseCase {
  constructor(private readonly repository: CourtRepository) {}

  execute(
    reservationId: string,
    input: { rating: number; comment?: string },
  ): Observable<CourtReview> {
    return this.repository.submitReview(reservationId, input);
  }
}
