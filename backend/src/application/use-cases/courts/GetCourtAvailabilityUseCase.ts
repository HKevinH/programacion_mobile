import { inject, injectable } from "tsyringe";
import { CourtAvailabilityByDateDTO } from "application/dto/CourtDTO";
import { generateDailySlots } from "application/services/CourtAvailabilityEngine";
import { CourtAvailability } from "domain/entities/CourtAvailability";
import { CourtReservationStatus } from "domain/entities/CourtReservation";
import {
  CourtNotFoundError,
  UserNotAuthorized,
  UserNotFoundError,
} from "domain/errors/DomainErrors";
import { CourtAvailabilityRepository } from "domain/repositories/CourtAvailabilityRepository";
import { CourtRepository } from "domain/repositories/CourtRepository";
import { CourtReservationRepository } from "domain/repositories/CourtReservationRepository";
import { UserRepository } from "domain/repositories/UserRepository";
import { Logger } from "shared/logger/Logger";

@injectable()
export class GetCourtAvailabilityUseCase {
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
    courtId: string,
    dateIso: string,
  ): Promise<CourtAvailabilityByDateDTO> {
    this.logger.info(`[GetCourtAvailability] court=${courtId} date=${dateIso}`);

    const requester = await this.userRepository.findById(requesterUserId);
    if (!requester) {
      throw new UserNotFoundError(requesterUserId);
    }

    const court = await this.courtRepository.findById(courtId);
    if (!court) {
      throw new CourtNotFoundError(courtId);
    }
    if (!court.isActive && court.landlordId !== requesterUserId) {
      throw new UserNotAuthorized(requesterUserId);
    }

    const date = new Date(`${dateIso}T00:00:00Z`);
    const config =
      (await this.courtAvailabilityRepository.findByCourtId(courtId)) ??
      CourtAvailability.createDisabledDefault(courtId);

    // We fetch a wider range to avoid timezone boundary issues (e.g. 10 PM Bogota is 3 AM UTC next day)
    const queryStart = new Date(date);
    queryStart.setUTCHours(queryStart.getUTCHours() - 12);
    const queryEnd = new Date(date);
    queryEnd.setUTCHours(queryEnd.getUTCHours() + 36);

    const reservations = await this.courtReservationRepository.findByCourtAndRange(
      courtId,
      queryStart,
      queryEnd,
      [CourtReservationStatus.CONFIRMED, CourtReservationStatus.PENDING],
    );

    const slots = generateDailySlots({
      date,
      config,
      blockedReservations: reservations,
    });

    return {
      courtId,
      date: dateIso,
      timezone: config.timezone,
      slotDurationMinutes: config.slotDurationMinutes,
      slots: slots.map((slot) => ({
        startAt: slot.startAt.toISOString(),
        endAt: slot.endAt.toISOString(),
        status: slot.status,
      })),
    };
  }
}
