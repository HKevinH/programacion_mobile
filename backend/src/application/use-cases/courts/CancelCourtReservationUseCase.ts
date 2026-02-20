import { inject, injectable } from "tsyringe";
import { CourtReservationResponseDTO } from "application/dto/CourtDTO";
import { CourtReservationEvent } from "domain/entities/CourtReservationEvent";
import { UserRole } from "domain/entities/User";
import {
  InvalidUserDataError,
  UserNotAuthorized,
  UserNotFoundError,
} from "domain/errors/DomainErrors";
import { CourtRepository } from "domain/repositories/CourtRepository";
import { CourtReservationRepository } from "domain/repositories/CourtReservationRepository";
import { UserRepository } from "domain/repositories/UserRepository";

@injectable()
export class CancelCourtReservationUseCase {
  constructor(
    @inject("CourtReservationRepository")
    private readonly courtReservationRepository: CourtReservationRepository,
    @inject("CourtRepository")
    private readonly courtRepository: CourtRepository,
    @inject("UserRepository")
    private readonly userRepository: UserRepository,
  ) {}

  async execute(
    requesterUserId: string,
    reservationId: string,
  ): Promise<CourtReservationResponseDTO> {
    const requester = await this.userRepository.findById(requesterUserId);
    if (!requester) {
      throw new UserNotFoundError(requesterUserId);
    }

    const reservation = await this.courtReservationRepository.findById(reservationId);
    if (!reservation) {
      throw new InvalidUserDataError("Reserva no encontrada");
    }

    const court = await this.courtRepository.findById(reservation.courtId);
    const canCancelAsLandlord =
      requester.role === UserRole.COURT_LANDLORD && court?.landlordId === requesterUserId;
    const canCancelAsAthlete =
      requester.role === UserRole.ATHLETE && reservation.athleteId === requesterUserId;

    if (!canCancelAsLandlord && !canCancelAsAthlete) {
      throw new UserNotAuthorized(requesterUserId);
    }

    reservation.cancel();
    await this.courtReservationRepository.update(reservation);
    await this.courtReservationRepository.saveEvent(
      CourtReservationEvent.create({
        reservationId: reservation.id,
        courtId: reservation.courtId,
        eventType: "cancelled",
        actorType: canCancelAsLandlord ? "landlord" : "athlete",
        actorId: requesterUserId,
      }),
    );

    return {
      id: reservation.id,
      courtId: reservation.courtId,
      athleteId: reservation.athleteId,
      startAt: reservation.startAt.toISOString(),
      endAt: reservation.endAt.toISOString(),
      status: reservation.status,
      createdAt: reservation.createdAt.toISOString(),
      updatedAt: reservation.updatedAt.toISOString(),
      cancelledAt: reservation.cancelledAt ? reservation.cancelledAt.toISOString() : null,
    };
  }
}
