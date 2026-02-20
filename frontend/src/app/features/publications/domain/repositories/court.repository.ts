import { Observable } from "rxjs";
import { Court, CourtLocation } from "../entities/court.entity";

export interface CreateCourtParams {
  readonly name: string;
  readonly description: string;
  readonly location: CourtLocation;
  readonly sportIds: string[];
  readonly rentalPrice: number;
  readonly allowsOnlinePayment: boolean;
  readonly images: File[];
}

export interface DiscoverCourtsResult {
  readonly courts: Court[];
  readonly personalizationApplied: boolean;
  readonly profileHints: {
    readonly missingSports: boolean;
    readonly missingLocation: boolean;
    readonly shouldSuggestProfileCompletion: boolean;
  };
}

export abstract class CourtRepository {
  abstract create(params: CreateCourtParams): Observable<Court>;
  abstract getMyCourts(): Observable<Court[]>;
  abstract getRecent(limit?: number): Observable<Court[]>;
  abstract getDiscover(params?: {
    limit?: number;
    radiusKm?: number;
    sort?: "relevance" | "date";
  }): Observable<DiscoverCourtsResult>;
}
