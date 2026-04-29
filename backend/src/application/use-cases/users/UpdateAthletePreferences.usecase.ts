import { inject, injectable } from "tsyringe";
import { UserRole } from "domain/entities/User";
import { UserRepository } from "domain/repositories/UserRepository";
import { SportsRepository } from "domain/repositories/SportsRepository";
import { InvalidUserDataError, UserNotAuthorized, UserNotFoundError } from "domain/errors/DomainErrors";
import { Logger } from "shared/logger/Logger";

export interface UpdateAthletePreferencesDTO {
  requesterUserId: string;
  favoriteSportIds: string[];
  baseLocation: {
    latitude: number;
    longitude: number;
    city?: string;
    address?: string;
  } | null;
  preferredRadiusKm?: number;
}

@injectable()
export class UpdateAthletePreferencesUseCase {
  constructor(
    @inject("UserRepository")
    private readonly userRepository: UserRepository,
    @inject("SportsRepository")
    private readonly sportsRepository: SportsRepository,
    @inject("Logger")
    private readonly logger: Logger,
  ) {}

  async execute(dto: UpdateAthletePreferencesDTO) {
    const user = await this.userRepository.findById(dto.requesterUserId);
    if (!user) {
      throw new UserNotFoundError(dto.requesterUserId);
    }

    if (user.role !== UserRole.ATHLETE) {
      throw new UserNotAuthorized(dto.requesterUserId);
    }

    const uniqueSportIds = Array.from(
      new Set(dto.favoriteSportIds.map((id) => id.trim()).filter((id) => id.length > 0)),
    );

    for (const sportId of uniqueSportIds) {
      const sport = await this.sportsRepository.findById(sportId);
      if (!sport || !sport.isActive) {
        throw new InvalidUserDataError(`Sport not found or inactive: ${sportId}`);
      }
    }

    user.updateAthletePreferences({
      favoriteSportIds: uniqueSportIds,
      baseLocation: dto.baseLocation,
      preferredRadiusKm: dto.preferredRadiusKm ?? user.athletePreferences?.preferredRadiusKm ?? 15,
    });

    await this.userRepository.save(user);
    this.logger.info(`[UpdateAthletePreferences] Updated preferences for user ${dto.requesterUserId}`);
    return user.toPrimitives();
  }
}
