import { inject, injectable } from "tsyringe";
import { UpdateCourtServiceInput } from "application/schemas/court-service.schema";
import { CourtServiceRepository } from "domain/repositories/CourtServiceRepository";
import { InvalidUserDataError } from "domain/errors/DomainErrors";

@injectable()
export class UpdateCourtServiceUseCase {
    constructor(
        @inject("CourtServiceRepository") private readonly repository: CourtServiceRepository
    ) { }

    async execute(input: UpdateCourtServiceInput): Promise<void> {
        const service = await this.repository.findById(input.id);
        if (!service) {
            throw new InvalidUserDataError(`El servicio con id ${input.id} no existe`);
        }

        if (input.name) {
            const existing = await this.repository.findByName(input.name);
            if (existing && existing.id !== input.id) {
                throw new InvalidUserDataError(`Ya existe otro servicio con el nombre "${input.name}"`);
            }
        }

        const updatedService = CourtService.create({
            id: service.id,
            name: input.name ?? service.name,
            iconKey: input.iconKey ?? service.iconKey,
            isActive: input.isActive ?? service.isActive,
            createdAt: service.createdAt,
            updatedAt: new Date(),
        });

        await this.repository.update(updatedService);
    }
}
import { CourtService } from "domain/entities/CourtService";
