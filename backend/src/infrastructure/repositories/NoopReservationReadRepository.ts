import { ReservationReadRepository } from "domain/repositories/ReservationReadRepository";

export class NoopReservationReadRepository implements ReservationReadRepository {
  async canUseReservation(courtReservationId: string, _requesterUserId: string): Promise<boolean> {
    // Temporary adapter until reservation bounded-context is implemented.
    return typeof courtReservationId === "string" && courtReservationId.trim().length > 0;
  }
}
