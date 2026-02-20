import { Injectable } from "@angular/core";
import { Observable } from "rxjs";
import { CourtRepository } from "../../domain/repositories/court.repository";
import { CourtUsageMetrics } from "../../domain/entities/court.entity";

@Injectable()
export class GetCourtUsageMetricsUseCase {
  constructor(private readonly repository: CourtRepository) {}

  execute(
    courtId: string,
    input: { from: string; to: string; groupBy?: "week" | "month" },
  ): Observable<CourtUsageMetrics> {
    return this.repository.getUsageMetrics(courtId, input);
  }
}
