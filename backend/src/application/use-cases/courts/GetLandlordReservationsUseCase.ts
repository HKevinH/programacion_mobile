import { inject, injectable } from "tsyringe";
import { LandlordCourtReservationItemDTO } from "application/dto/CourtDTO";
import { CourtReservationStatus } from "domain/entities/CourtReservation";
import { UserNotAuthorized, UserNotFoundError } from "domain/errors/DomainErrors";
import { CourtRepository } from "domain/repositories/CourtRepository";
import { CourtReservationRepository } from "domain/repositories/CourtReservationRepository";
import { UserRepository } from "domain/repositories/UserRepository";
import { UserRole } from "domain/entities/User";

interface GetLandlordReservationsInput {
  requesterUserId: string;
}

@injectable()
export class GetLandlordReservationsUseCase {
  constructor(
    @inject("UserRepository")
    private readonly userRepository: UserRepository,
    @inject("CourtReservationRepository")
    private readonly courtReservationRepository: CourtReservationRepository,
    @inject("CourtRepository")
    private readonly courtRepository: CourtRepository,
    @inject("CourtAvailabilityRepository")
    private readonly courtAvailabilityRepository: any,
  ) {}

  async execute(input: GetLandlordReservationsInput): Promise<LandlordCourtReservationItemDTO[]> {
    const requester = await this.userRepository.findById(input.requesterUserId);
    if (!requester) {
      throw new UserNotFoundError(input.requesterUserId);
    }

    if (requester.role !== UserRole.COURT_LANDLORD) {
      throw new UserNotAuthorized(input.requesterUserId);
    }

    // 1. Get landlord's courts
    const courts = await this.courtRepository.findByLandlordId(input.requesterUserId);
    if (courts.length === 0) {
      return [];
    }

    const courtIds = courts.map((c) => c.id);
    const courtNameById = new Map(courts.map((c) => [c.id, c.name]));

    // 2. Get reservations for those courts
    const reservations = await this.courtReservationRepository.findByCourtIds(courtIds);

    // 3. Get athlete information for each reservation
    const athleteIds = Array.from(new Set(reservations.map((r) => r.athleteId)));
    const athletes = await Promise.all(athleteIds.map((id) => this.userRepository.findById(id)));
    const athleteById = new Map(
      athletes.filter((a): a is NonNullable<typeof a> => !!a).map((a) => [a.id, a]),
    );

    // 4. Get availability configs for cancellation policies
    const availabilities = await Promise.all(
      courtIds.map((courtId) => this.courtAvailabilityRepository.findByCourtId(courtId)),
    );
    const cancellationPolicyByCourtId = new Map<string, number>();
    availabilities.forEach((config) => {
      if (config) {
        cancellationPolicyByCourtId.set(config.courtId, config.minCancellationHoursBefore);
      }
    });

    const now = Date.now();

    return reservations.map((reservation) => {
      const athlete = athleteById.get(reservation.athleteId);
      
      const displayStatus =
        reservation.status === CourtReservationStatus.CANCELLED
          ? "cancelled"
          : reservation.status === CourtReservationStatus.REJECTED
            ? "rejected"
            : reservation.status === CourtReservationStatus.PENDING
              ? "pending"
              : reservation.endAt.getTime() <= now || reservation.status === CourtReservationStatus.EXPIRED
                ? "finished"
                : "confirmed";

      return {
        id: reservation.id,
        courtId: reservation.courtId,
        courtName: courtNameById.get(reservation.courtId) ?? "Cancha",
        athleteId: reservation.athleteId,
        athleteName: athlete ? `${athlete.firstName} ${athlete.lastName}` : "Usuario",
        athletePhotoUrl: athlete?.profileImageUrl ?? null,
        startAt: reservation.startAt.toISOString(),
        endAt: reservation.endAt.toISOString(),
        status: reservation.status,
        displayStatus,
        hasReview: false, // Landlords don't need to know if they reviewed it here yet
        reviewRating: null,
        reviewComment: null,
        minCancellationHoursBefore: cancellationPolicyByCourtId.get(reservation.courtId) ?? 24,
        createdAt: reservation.createdAt.toISOString(),
        updatedAt: reservation.updatedAt.toISOString(),
        cancelledAt: reservation.cancelledAt ? reservation.cancelledAt.toISOString() : null,
      };
    });
  }
}
