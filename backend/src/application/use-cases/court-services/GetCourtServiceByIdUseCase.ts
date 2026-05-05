import { inject, injectable } from "tsyringe";
import { CourtService } from "domain/entities/CourtService";
import { CourtServiceRepository } from "domain/repositories/CourtServiceRepository";

@injectable()
export class GetCourtServiceByIdUseCase {
    constructor(
        @inject("CourtServiceRepository") private readonly repository: CourtServiceRepository
    ) { }

    async execute(id: string): Promise<CourtService | null> {
        return this.repository.findById(id);
    }
}
