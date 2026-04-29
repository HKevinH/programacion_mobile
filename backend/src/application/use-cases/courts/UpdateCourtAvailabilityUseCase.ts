import { inject, injectable } from "tsyringe";
import {
  CourtAvailabilityConfigDTO,
  CourtAvailabilityDayRuleDTO,
} from "application/dto/CourtDTO";
import { CourtAvailability } from "domain/entities/CourtAvailability";
import { UserRole } from "domain/entities/User";
import {
  CourtNotFoundError,
  InvalidUserDataError,
  UserNotAuthorized,
  UserNotFoundError,
} from "domain/errors/DomainErrors";
import { CourtAvailabilityRepository } from "domain/repositories/CourtAvailabilityRepository";
import { CourtRepository } from "domain/repositories/CourtRepository";
import { UserRepository } from "domain/repositories/UserRepository";
import { Logger } from "shared/logger/Logger";

@injectable()
export class UpdateCourtAvailabilityUseCase {
  constructor(
    @inject("CourtRepository")
    private readonly courtRepository: CourtRepository,
    @inject("CourtAvailabilityRepository")
    private readonly courtAvailabilityRepository: CourtAvailabilityRepository,
    @inject("UserRepository")
    private readonly userRepository: UserRepository,
    @inject("Logger")
    private readonly logger: Logger,
  ) {}

  async execute(
    requesterUserId: string,
    courtId: string,
    input: {
      slotDurationMinutes: number;
      minReservationDurationMinutes: number;
      timezone: string;
      weeklyRules: CourtAvailabilityDayRuleDTO[];
      minCancellationHoursBefore?: number;
    },
  ): Promise<CourtAvailabilityConfigDTO> {
    this.logger.info(`[UpdateCourtAvailability] court=${courtId} user=${requesterUserId}`);

    const requester = await this.userRepository.findById(requesterUserId);
    if (!requester) {
      throw new UserNotFoundError(requesterUserId);
    }
    if (requester.role !== UserRole.COURT_LANDLORD) {
      throw new UserNotAuthorized(requesterUserId);
    }

    const court = await this.courtRepository.findById(courtId);
    if (!court) {
      throw new CourtNotFoundError(courtId);
    }
    if (court.landlordId !== requesterUserId) {
      throw new UserNotAuthorized(requesterUserId);
    }

    if (input.minReservationDurationMinutes % input.slotDurationMinutes !== 0) {
      throw new InvalidUserDataError(
        "La duracion minima debe ser multiplo de la duracion de franja",
      );
    }

    const config = CourtAvailability.create({
      courtId,
      slotDurationMinutes: input.slotDurationMinutes,
      minReservationDurationMinutes: input.minReservationDurationMinutes,
      timezone: input.timezone,
      weeklyRules: input.weeklyRules,
      minCancellationHoursBefore: input.minCancellationHoursBefore,
      updatedAt: new Date(),
    });
    await this.courtAvailabilityRepository.save(config);
    return config.toPrimitives();
  }
}
