import { inject, injectable } from "tsyringe";
import { CourtResponseDTO } from "application/dto/CourtDTO";
import { UserRole } from "domain/entities/User";
import { UserNotAuthorized, UserNotFoundError } from "domain/errors/DomainErrors";
import { CourtRepository } from "domain/repositories/CourtRepository";
import { UserRepository } from "domain/repositories/UserRepository";
import { Logger } from "shared/logger/Logger";

@injectable()
export class GetMyCourtsUseCase {
  constructor(
    @inject("CourtRepository")
    private readonly courtRepository: CourtRepository,
    @inject("UserRepository")
    private readonly userRepository: UserRepository,
    @inject("Logger")
    private readonly logger: Logger,
  ) {}

  async execute(requesterUserId: string): Promise<CourtResponseDTO[]> {
    this.logger.info(`[GetMyCourts] Fetching courts for user ${requesterUserId}`);

    const requester = await this.userRepository.findById(requesterUserId);
    if (!requester) {
      throw new UserNotFoundError(requesterUserId);
    }

    if (requester.role !== UserRole.COURT_LANDLORD) {
      throw new UserNotAuthorized(requesterUserId);
    }

    const courts = await this.courtRepository.findByLandlordId(requesterUserId);
    return courts.map((court) => court.toPrimitives());
  }
}
