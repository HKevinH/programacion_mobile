import { inject, injectable } from "tsyringe";
import { CourtReservationResponseDTO } from "application/dto/CourtDTO";
import { isRangeWithinConfiguredWindows } from "application/services/CourtAvailabilityEngine";
import { CourtAvailability } from "domain/entities/CourtAvailability";
import {
  CourtReservation,
  CourtReservationStatus,
} from "domain/entities/CourtReservation";
import { CourtReservationEvent } from "domain/entities/CourtReservationEvent";
import { UserRole } from "domain/entities/User";
import {
  CourtNotFoundError,
  InvalidUserDataError,
  UserNotAuthorized,
  UserNotFoundError,
} from "domain/errors/DomainErrors";
import { CourtAvailabilityRepository } from "domain/repositories/CourtAvailabilityRepository";
import { CourtRepository } from "domain/repositories/CourtRepository";
import { CourtReservationRepository } from "domain/repositories/CourtReservationRepository";
import { UserRepository } from "domain/repositories/UserRepository";
import { Logger } from "shared/logger/Logger";

@injectable()
export class CreateCourtReservationUseCase {
  constructor(
    @inject("CourtRepository")
    private readonly courtRepository: CourtRepository,
    @inject("CourtAvailabilityRepository")
    private readonly courtAvailabilityRepository: CourtAvailabilityRepository,
    @inject("CourtReservationRepository")
    private readonly courtReservationRepository: CourtReservationRepository,
    @inject("UserRepository")
    private readonly userRepository: UserRepository,
    @inject("Logger")
    private readonly logger: Logger,
  ) {}

  async execute(
    requesterUserId: string,
    input: { courtId: string; startAt: string; endAt: string },
  ): Promise<CourtReservationResponseDTO> {
    const requester = await this.userRepository.findById(requesterUserId);
    if (!requester) {
      throw new UserNotFoundError(requesterUserId);
    }
    const allowedRoles = [UserRole.ATHLETE, UserRole.COURT_LANDLORD];
    if (!allowedRoles.includes(requester.role)) {
      throw new UserNotAuthorized(requesterUserId);
    }

    const court = await this.courtRepository.findById(input.courtId);
    if (!court || !court.isActive) {
      throw new CourtNotFoundError(input.courtId);
    }

    const startAt = new Date(input.startAt);
    const endAt = new Date(input.endAt);
    const now = new Date();
    if (Number.isNaN(startAt.getTime()) || Number.isNaN(endAt.getTime())) {
      throw new InvalidUserDataError("Fechas de reserva invalidas");
    }
    if (startAt >= endAt) {
      throw new InvalidUserDataError("El inicio debe ser menor al fin");
    }
    if (startAt <= now) {
      throw new InvalidUserDataError("No se pueden crear reservas en el pasado");
    }

    const config =
      (await this.courtAvailabilityRepository.findByCourtId(court.id)) ??
      CourtAvailability.createDisabledDefault(court.id);
    const durationMinutes = (endAt.getTime() - startAt.getTime()) / (1000 * 60);
    if (durationMinutes < config.minReservationDurationMinutes) {
      throw new InvalidUserDataError("La reserva no cumple la duracion minima configurada");
    }
    if (durationMinutes % config.slotDurationMinutes !== 0) {
      throw new InvalidUserDataError(
        "La reserva debe respetar la granularidad de franja configurada",
      );
    }
    if (!isRangeWithinConfiguredWindows({ config, startAt, endAt })) {
      throw new InvalidUserDataError("El horario seleccionado no esta habilitado");
    }

    const overlaps = await this.courtReservationRepository.findByCourtAndRange(
      court.id,
      startAt,
      endAt,
      [CourtReservationStatus.CONFIRMED],
    );
    if (overlaps.length > 0) {
      throw new InvalidUserDataError("El horario seleccionado ya esta ocupado");
    }

    const reservation = CourtReservation.create({
      courtId: court.id,
      athleteId: requesterUserId,
      startAt,
      endAt,
      status: CourtReservationStatus.CONFIRMED,
    });
    await this.courtReservationRepository.save(reservation);

    await this.courtReservationRepository.saveEvent(
      CourtReservationEvent.create({
        reservationId: reservation.id,
        courtId: reservation.courtId,
        eventType: "created",
        actorType: "athlete",
        actorId: requesterUserId,
      }),
    );
    await this.courtReservationRepository.saveEvent(
      CourtReservationEvent.create({
        reservationId: reservation.id,
        courtId: reservation.courtId,
        eventType: "confirmed",
        actorType: "system",
        actorId: "system",
      }),
    );

    this.logger.info(
      `[CreateCourtReservation] reservation=${reservation.id} court=${reservation.courtId}`,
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
