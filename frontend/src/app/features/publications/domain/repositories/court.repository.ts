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

export abstract class CourtRepository {
  abstract create(params: CreateCourtParams): Observable<Court>;
  abstract getMyCourts(): Observable<Court[]>;
  abstract getRecent(limit?: number): Observable<Court[]>;
}
