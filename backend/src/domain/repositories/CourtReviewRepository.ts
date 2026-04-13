export interface CourtReviewSignal {
  courtId: string;
  averageRating: number | null;
  reviewCount: number;
  sampleComments: string[];
}

export interface CourtReviewRepository {
  findSignalsByCourtIds(courtIds: string[]): Promise<Map<string, CourtReviewSignal>>;
}
