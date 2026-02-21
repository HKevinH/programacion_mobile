export interface ReservationReadRepository {
  canUseReservation(
    courtReservationId: string,
    requesterUserId: string,
    expectedCourtId?: string,
  ): Promise<boolean>;
}
