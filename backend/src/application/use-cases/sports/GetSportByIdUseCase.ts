

import { SportProps } from "domain/entities/Sports";
import { SportsRepository } from "domain/repositories/SportsRepository";
import { Logger } from "shared/logger/Logger";
import { inject, injectable } from "tsyringe";

/**
 * @title Use Case.
 * @description Trae un deporte por su ID.
 */

@injectable()
export class GetSportByIdUseCase {
    constructor(
        @inject('SportsRepository') private readonly sportsRepository: SportsRepository,
        @inject('Logger') private readonly logger: Logger
    ) { }

    async execute(sportId: string): Promise<SportProps | null> {
        this.logger.info(`[GetSportById] Fetching sport with ID: ${sportId}`);
        const sport = await this.sportsRepository.findById(sportId);
        if (!sport) {
            this.logger.warn(`[GetSportById] Sport not found with ID: ${sportId}`);
            return null;
        }
        this.logger.info(`[GetSportById] Sport found: ${sport.name} (ID: ${sport.id})`);
        return sport.toPrimitives();
    }
}