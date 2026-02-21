import { inject, injectable } from "tsyringe";
import { CourtResponseDTO } from "application/dto/CourtDTO";
import { CourtRepository } from "domain/repositories/CourtRepository";
import { Logger } from "shared/logger/Logger";

@injectable()
export class GetRecentCourtsUseCase {
  constructor(
    @inject("CourtRepository")
    private readonly courtRepository: CourtRepository,
    @inject("Logger")
    private readonly logger: Logger,
  ) {}

  async execute(limit: number = 15): Promise<CourtResponseDTO[]> {
    const safeLimit = Number.isFinite(limit) && limit > 0 ? Math.min(limit, 30) : 15;
    this.logger.info(`[GetRecentCourts] Fetching latest courts with limit ${safeLimit}`);
    const courts = await this.courtRepository.findRecent(safeLimit);
    return courts.map((court) => court.toPrimitives());
  }
}
