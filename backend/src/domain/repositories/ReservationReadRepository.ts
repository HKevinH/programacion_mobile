export interface ReservationReadRepository {
  canUseReservation(courtReservationId: string, requesterUserId: string): Promise<boolean>;
}
