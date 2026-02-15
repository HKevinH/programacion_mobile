import { injectable, inject } from 'tsyringe';
import { UserRepository } from '../../../domain/repositories/UserRepository';
import { UserResponseDTO } from '../../dto/UserDTO';
import { UserNotFoundError } from '../../../domain/errors/DomainErrors';
import { Logger } from '../../../shared/logger/Logger';

/**
 * @title Use Case.
 * @description Obtiene un usuario por ID.
 */
@injectable()
export class GetUserUseCase {
    constructor(
        @inject('UserRepository') private readonly userRepository: UserRepository,
        @inject('Logger') private readonly logger: Logger
    ) { }

    async execute(userId: string): Promise<UserResponseDTO> {
        const user = await this.userRepository.findById(userId);

        if (!user) {
            throw new UserNotFoundError(userId);
        }

        return user.toPrimitives();
    }
}
