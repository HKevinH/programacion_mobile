

import { Sports, SportProps } from "../../../domain/entities/Sports";
import { SportsRepository } from "../../../domain/repositories/SportsRepository";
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
        @inject('Logger') private readonly logger: Logger
    ) { }

    async execute(dto: SportProps): Promise<SportProps> {
        this.logger.info(`[CreateSports] Attempting to create sport: ${dto.name}`);
        const sport = Sports.create(dto);
        const existingSport = await this.sportsRepository.findByName(sport.name);

        if (existingSport) {
            this.logger.error(`[CreateSports] Sport with name already exists: ${sport.name}`);
            throw new Error('Un deporte con ese nombre ya existe');
        }

        await this.sportsRepository.save(sport);
        this.logger.info(`[CreateSports] Sport created successfully: ${sport.id}`);
        const data = Sports.create({
            id: sport.id,
            name: sport.name,
            icon: sport.icon,
            isActive: sport.isActive,
        });
        return data;
    }
}