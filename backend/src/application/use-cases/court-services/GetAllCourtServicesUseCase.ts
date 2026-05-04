import { inject, injectable } from "tsyringe";
import { CourtService } from "domain/entities/CourtService";
import { CourtServiceRepository } from "domain/repositories/CourtServiceRepository";

@injectable()
export class GetAllCourtServicesUseCase {
    constructor(
        @inject("CourtServiceRepository") private readonly repository: CourtServiceRepository
    ) { }

    async execute(): Promise<CourtService[]> {
        return this.repository.findAll();
    }
}
