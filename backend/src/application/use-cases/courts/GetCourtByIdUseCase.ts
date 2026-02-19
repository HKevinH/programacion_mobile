import { inject, injectable } from "tsyringe";
import { CourtResponseDTO } from "application/dto/CourtDTO";
import { CourtNotFoundError, UserNotAuthorized, UserNotFoundError } from "domain/errors/DomainErrors";
import { CourtRepository } from "domain/repositories/CourtRepository";
import { UserRepository } from "domain/repositories/UserRepository";
import { Logger } from "shared/logger/Logger";

@injectable()
export class GetCourtByIdUseCase {
  constructor(
    @inject("CourtRepository")
    private readonly courtRepository: CourtRepository,
    @inject("UserRepository")
    private readonly userRepository: UserRepository,
    @inject("Logger")
    private readonly logger: Logger,
  ) {}

  async execute(
    requesterUserId: string,
    courtId: string,
  ): Promise<CourtResponseDTO> {
    this.logger.info(`[GetCourtById] Fetching court ${courtId}`);

    const requester = await this.userRepository.findById(requesterUserId);
    if (!requester) {
      throw new UserNotFoundError(requesterUserId);
    }

    const court = await this.courtRepository.findById(courtId);
    if (!court) {
      throw new CourtNotFoundError(courtId);
    }

    if (court.landlordId !== requesterUserId) {
      throw new UserNotAuthorized(requesterUserId);
    }

    return court.toPrimitives();
  }
}
