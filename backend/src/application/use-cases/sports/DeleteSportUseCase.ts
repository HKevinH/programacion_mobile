

/**
 * @title Use Case.
 * @description Este caso de uso se encarga de la lógica para obtener todos los deportes disponibles.
 */

import { SportsRepository } from "domain/repositories/SportsRepository";
import { Logger } from "shared/logger/Logger";
import { inject, injectable } from "tsyringe";

@injectable()
export class DeleteSportUseCase {
    constructor(
        @inject('SportsRepository') private readonly sportsRepository: SportsRepository,
        @inject('Logger') private readonly logger: Logger
    ) { }

    async execute(sportId: string): Promise<void> {
        this.logger.info(`[DeleteSport] Attempting to delete sport with ID: ${sportId}`);
        const sport = await this.sportsRepository.findById(sportId);
        if (!sport) {
            this.logger.error(`[DeleteSport] Sport not found with ID: ${sportId}`);
            throw new Error('Deporte no encontrado');
        }

        await this.sportsRepository.delete(sportId);
        this.logger.info(`[DeleteSport] Sport deleted successfully with ID: ${sportId}`);
    }
}