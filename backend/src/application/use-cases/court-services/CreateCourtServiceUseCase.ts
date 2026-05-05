import { inject, injectable } from "tsyringe";
import { CreateCourtServiceInput } from "application/schemas/court-service.schema";
import { CourtService } from "domain/entities/CourtService";
import { CourtServiceRepository } from "domain/repositories/CourtServiceRepository";
import { UserRole } from "domain/entities/User";
import { UserRepository } from "domain/repositories/UserRepository";
import { InvalidUserDataError, UserNotAuthorized } from "domain/errors/DomainErrors";

@injectable()
export class CreateCourtServiceUseCase {
    constructor(
        @inject("CourtServiceRepository") private readonly repository: CourtServiceRepository,
        @inject("UserRepository") private readonly userRepository: UserRepository
    ) { }

    async execute(requesterUserId: string, input: CreateCourtServiceInput): Promise<CourtService> {
        const requester = await this.userRepository.findById(requesterUserId);
        if (!requester || requester.role !== UserRole.ADMIN) {
            throw new UserNotAuthorized("User is not authorized to create court services");
        }

        const existing = await this.repository.findByName(input.name);
        if (existing) {
            throw new InvalidUserDataError(`El servicio "${input.name}" ya existe`);
        }

        const service = CourtService.create({
            name: input.name,
            iconKey: input.iconKey,
        });

        await this.repository.save(service);
        return service;
    }
}
