import { Injectable } from "@angular/core";
import { Observable } from "rxjs";
import { CourtRepository, DiscoverCourtsResult } from "../../domain/repositories/court.repository";

@Injectable()
export class GetDiscoverCourtsUseCase {
  constructor(private readonly repository: CourtRepository) {}

  execute(params?: {
    limit?: number;
    radiusKm?: number;
    sort?: "relevance" | "date";
    useAI?: boolean;
    sportId?: string;
    maxPrice?: number;
  }): Observable<DiscoverCourtsResult> {
    return this.repository.getDiscover(params);
  }
}
