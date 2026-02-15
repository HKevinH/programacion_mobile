

/**
 * @title Use Case.
 * @description Este caso de uso se encarga de la lógica para obtener todos los deportes disponibles.
 */

import { SportProps } from "domain/entities/Sports";
import { SportsRepository } from "domain/repositories/SportsRepository";
import { Logger } from "shared/logger/Logger";
import { inject, injectable } from "tsyringe";


@injectable()
export class GetAllSportsUseCase {
    constructor(
        @inject('SportsRepository') private readonly sportsRepository: SportsRepository,
        @inject('Logger') private readonly logger: Logger
    ) { }

    async execute(): Promise<SportProps[]> {
        this.logger.info(`[GetAllSports] Fetching all sports`);
        const sports = await this.sportsRepository.findAll();
        this.logger.info(`[GetAllSports] Retrieved ${sports.length} sports`);
        return sports.map(sport => sport.toPrimitives());
    }

    async executeActive(): Promise<SportProps[]> {
        this.logger.info(`[GetAllSports] Fetching active sports`);
        const sports = await this.sportsRepository.findAll();
        const activeSports = sports.filter(sport => sport.isActive);
        this.logger.info(`[GetAllSports] Retrieved ${activeSports.length} active sports`);
        return activeSports.map(sport => sport.toPrimitives());
    }
}