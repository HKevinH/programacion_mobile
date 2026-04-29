import { CourtReviewRecord } from "./CourtReviewWriteRepository";

export interface CourtReviewSignal {
  courtId: string;
  averageRating: number | null;
  reviewCount: number;
  sampleComments: string[];
}

export interface CourtReviewRepository {
  findSignalsByCourtIds(courtIds: string[]): Promise<Map<string, CourtReviewSignal>>;
  findByCourtId(courtId: string, limit?: number): Promise<CourtReviewRecord[]>;
}
