
import { CreateSportsDTO, SportsResponseDTO } from "../../dto/SportsDTO";
import { SPORT_ICON_CATALOG, isValidSportIconKey } from "../../constants/sport-icon-catalog";
import { Sports } from "../../../domain/entities/Sports";
import { UserRole } from "../../../domain/entities/User";
import { UserNotAuthorized, UserNotFoundError } from "../../../domain/errors/DomainErrors";
import { SportsRepository } from "../../../domain/repositories/SportsRepository";
import { UserRepository } from "../../../domain/repositories/UserRepository";
import { injectable, inject } from "tsyringe";
import { Logger } from "../../../shared/logger/Logger";




/** * @title Use Case
 * @description Crea un nuevo deporte.
 * @follows Single Responsibility Principle
 * @throws Error si el deporte no se pudo crear.
 */
@injectable()

export class CreateSportsUseCase {
    constructor(
        @inject('SportsRepository') private readonly sportsRepository: SportsRepository,
        @inject('UserRepository') private readonly userRepository: UserRepository,
        @inject('Logger') private readonly logger: Logger
    ) { }

    async execute(requesterUserId: string, dto: CreateSportsDTO): Promise<SportsResponseDTO> {
        this.logger.info(`[CreateSports] Attempting to create sport: ${dto.name}`);
        const requester = await this.userRepository.findById(requesterUserId);

        if (!requester) {
            this.logger.error(`[CreateSports] Requester user not found: ${requesterUserId}`);
            throw new UserNotFoundError(requesterUserId);
        }

        if (requester.role !== UserRole.ADMIN) {
            this.logger.warn(`[CreateSports] User ${requesterUserId} tried to create sport without admin role`);
            throw new UserNotAuthorized(requesterUserId);
        }

        if (!isValidSportIconKey(dto.iconKey)) {
            this.logger.warn(`[CreateSports] Invalid icon key: ${dto.iconKey}`);
            throw new Error(`Icon key "${dto.iconKey}" is not allowed`);
        }

        const sport = Sports.create(dto);
        const existingSport = await this.sportsRepository.findByName(sport.name);

        if (existingSport) {
            this.logger.error(`[CreateSports] Sport with name already exists: ${sport.name}`);
            throw new Error('Un deporte con ese nombre ya existe');
        }

        await this.sportsRepository.save(sport);
        this.logger.info(`[CreateSports] Sport created successfully: ${sport.id}`);
        return sport.toPrimitives();
    }

    getAvailableIcons() {
        return SPORT_ICON_CATALOG;
    }
}
