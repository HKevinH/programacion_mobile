import { inject, injectable } from "tsyringe";
import { MyCourtReservationItemDTO } from "application/dto/CourtDTO";
import { CourtReservationStatus } from "domain/entities/CourtReservation";
import { UserNotFoundError } from "domain/errors/DomainErrors";
import { CourtRepository } from "domain/repositories/CourtRepository";
import { CourtReservationRepository } from "domain/repositories/CourtReservationRepository";
import { CourtReviewWriteRepository } from "domain/repositories/CourtReviewWriteRepository";
import { UserRepository } from "domain/repositories/UserRepository";

interface GetMyCourtReservationsInput {
  requesterUserId: string;
  courtId?: string;
}

@injectable()
export class GetMyCourtReservationsUseCase {
  constructor(
    @inject("UserRepository")
    private readonly userRepository: UserRepository,
    @inject("CourtReservationRepository")
    private readonly courtReservationRepository: CourtReservationRepository,
    @inject("CourtRepository")
    private readonly courtRepository: CourtRepository,
    @inject("CourtReviewWriteRepository")
    private readonly courtReviewWriteRepository: CourtReviewWriteRepository,
    @inject("CourtAvailabilityRepository")
    private readonly courtAvailabilityRepository: any,
  ) {}

  async execute(input: GetMyCourtReservationsInput): Promise<MyCourtReservationItemDTO[]> {
    const requester = await this.userRepository.findById(input.requesterUserId);
    if (!requester) {
      throw new UserNotFoundError(input.requesterUserId);
    }

    const reservations = await this.courtReservationRepository.findByAthleteId(
      input.requesterUserId,
      [
        CourtReservationStatus.PENDING,
        CourtReservationStatus.CONFIRMED,
        CourtReservationStatus.CANCELLED,
        CourtReservationStatus.REJECTED,
        CourtReservationStatus.EXPIRED,
      ],
    );

    const filteredReservations = input.courtId
      ? reservations.filter((reservation) => reservation.courtId === input.courtId)
      : reservations;

    const courtIds = Array.from(new Set(filteredReservations.map((reservation) => reservation.courtId)));
    const courts = await Promise.all(courtIds.map(async (courtId) => this.courtRepository.findById(courtId)));
    const reviews = await Promise.all(
      filteredReservations.map((reservation) =>
        this.courtReviewWriteRepository.findByReservationAndCourt(reservation.id, reservation.courtId),
      ),
    );
    const reviewByReservationId = new Map(
      reviews
        .filter((review): review is NonNullable<typeof review> => Boolean(review))
        .map((review) => [review.reservationId, review]),
    );
    const availabilities = await Promise.all(
      courtIds.map(async (courtId) => this.courtAvailabilityRepository.findByCourtId(courtId)),
    );
    const cancellationPolicyByCourtId = new Map<string, number>();
    availabilities.forEach((config) => {
      if (config) {
        cancellationPolicyByCourtId.set(config.courtId, config.minCancellationHoursBefore);
      }
    });

    const courtNameById = new Map<string, string>();
    courts.forEach((court) => {
      if (court) {
        courtNameById.set(court.id, court.name);
      }
    });

    const now = Date.now();
    return filteredReservations.map((reservation) => {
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
        startAt: reservation.startAt.toISOString(),
        endAt: reservation.endAt.toISOString(),
        status: reservation.status,
        displayStatus,
        hasReview: reviewByReservationId.has(reservation.id),
        reviewRating: reviewByReservationId.get(reservation.id)?.rating ?? null,
        reviewComment: reviewByReservationId.get(reservation.id)?.comment ?? null,
        minCancellationHoursBefore: cancellationPolicyByCourtId.get(reservation.courtId) ?? 24,
        createdAt: reservation.createdAt.toISOString(),
        updatedAt: reservation.updatedAt.toISOString(),
        cancelledAt: reservation.cancelledAt ? reservation.cancelledAt.toISOString() : null,
      };
    });
  }
}
