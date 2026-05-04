import { inject, injectable } from "tsyringe";
import { CourtServiceRepository } from "domain/repositories/CourtServiceRepository";
import { InvalidUserDataError } from "domain/errors/DomainErrors";

@injectable()
export class DeleteCourtServiceUseCase {
    constructor(
        @inject("CourtServiceRepository") private readonly repository: CourtServiceRepository
    ) { }

    async execute(id: string): Promise<void> {
        const service = await this.repository.findById(id);
        if (!service) {
            throw new InvalidUserDataError(`El servicio con id ${id} no existe`);
        }
        await this.repository.delete(id);
    }
}
