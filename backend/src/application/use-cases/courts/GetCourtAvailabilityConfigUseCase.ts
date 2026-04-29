import { inject, injectable } from "tsyringe";
import { CourtAvailabilityConfigDTO } from "application/dto/CourtDTO";
import { CourtAvailability } from "domain/entities/CourtAvailability";
import {
  CourtNotFoundError,
  UserNotFoundError,
} from "domain/errors/DomainErrors";
import { CourtAvailabilityRepository } from "domain/repositories/CourtAvailabilityRepository";
import { CourtRepository } from "domain/repositories/CourtRepository";
import { UserRepository } from "domain/repositories/UserRepository";
import { Logger } from "shared/logger/Logger";

@injectable()
export class GetCourtAvailabilityConfigUseCase {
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
  ): Promise<CourtAvailabilityConfigDTO> {
    this.logger.info(`[GetCourtAvailabilityConfig] court=${courtId} user=${requesterUserId}`);

    const requester = await this.userRepository.findById(requesterUserId);
    if (!requester) {
      throw new UserNotFoundError(requesterUserId);
    }

    const court = await this.courtRepository.findById(courtId);
    if (!court) {
      throw new CourtNotFoundError(courtId);
    }

    const config =
      (await this.courtAvailabilityRepository.findByCourtId(courtId)) ??
      CourtAvailability.createDisabledDefault(courtId);

    return config.toPrimitives();
  }
}
