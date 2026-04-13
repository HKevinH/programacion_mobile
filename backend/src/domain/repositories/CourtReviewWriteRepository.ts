export interface CreateCourtReviewInput {
  reservationId: string;
  courtId: string;
  athleteId: string;
  rating: number;
  comment: string | null;
}

export interface CourtReviewRecord {
  id: string;
  reservationId: string;
  courtId: string;
  athleteId: string;
  rating: number;
  comment: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface CourtReviewWriteRepository {
  createOrUpdate(input: CreateCourtReviewInput): Promise<CourtReviewRecord>;
  findByReservationId(reservationId: string): Promise<CourtReviewRecord | null>;
}
