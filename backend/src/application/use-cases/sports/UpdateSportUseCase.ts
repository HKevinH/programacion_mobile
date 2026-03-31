

/**
 * @title Use Case.
 * @description Este caso actualiza un deporte existente.
 */


import { SportProps, Sports } from "../../../domain/entities/Sports";
import { SportsRepository } from "../../../domain/repositories/SportsRepository";
import { Logger } from "../../../shared/logger/Logger";
import { inject, injectable } from "tsyringe";

@injectable()
export class UpdateSportUseCase {
    constructor(
        @inject('SportsRepository') private readonly sportsRepository: SportsRepository,
        @inject('Logger') private readonly logger: Logger
    ) { }

    async execute(sportProps: SportProps): Promise<void> {
        this.logger.info(`[UpdateSport] Updating sport with ID: ${sportProps.id}`);
        if (!sportProps.id) {
            this.logger.error(`[UpdateSport] Sport ID is required for update`);
            throw new Error('El ID del deporte es requerido para actualizar');
        }
        const existingSport = await this.sportsRepository.findById(sportProps.id);
        if (!existingSport) {
            this.logger.error(`[UpdateSport] Sport not found with ID: ${sportProps.id}`);
            throw new Error('Deporte no encontrado');
        }

        // We re-create the sport with the updated values but keeping the original createdAt
        const updatedSport = Sports.create({
            ...sportProps,
            createdAt: existingSport.createdAt
        });

        await this.sportsRepository.update(updatedSport);
        this.logger.info(`[UpdateSport] Sport updated with ID: ${sportProps.id}`);
    }

}