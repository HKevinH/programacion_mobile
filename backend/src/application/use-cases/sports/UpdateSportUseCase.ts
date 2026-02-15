

/**
 * @title Use Case.
 * @description Este caso actualiza un deporte existente.
 */


import { SportProps } from "domain/entities/Sports";
import { SportsRepository } from "domain/repositories/SportsRepository";
import { Logger } from "shared/logger/Logger";
import { inject, injectable } from "tsyringe";

@injectable()
export class UpdateSportUseCase {
    constructor(
        @inject('SportsRepository') private readonly sportsRepository: SportsRepository,
        @inject('Logger') private readonly logger: Logger
    ) { }

    async execute(sport: SportProps): Promise<void> {
        this.logger.info(`[UpdateSport] Updating sport with ID: ${sport.id}`);
        if (!sport.id) {
            this.logger.error(`[UpdateSport] Sport ID is required for update`);
            throw new Error('El ID del deporte es requerido para actualizar');
        }
        const existingSport = await this.sportsRepository.findById(sport.id);
        if (!existingSport) {
            this.logger.error(`[UpdateSport] Sport not found with ID: ${sport.id}`);
            throw new Error('Deporte no encontrado');
        }

        await this.sportsRepository.update(existingSport);
        this.logger.info(`[UpdateSport] Sport updated with ID: ${sport.id}`);
    }

}