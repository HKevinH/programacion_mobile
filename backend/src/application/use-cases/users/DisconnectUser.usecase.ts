import { injectable, inject } from 'tsyringe';
import { UserRepository } from '../../../domain/repositories/UserRepository';
import { UserResponseDTO } from '../../dto/UserDTO';
import { UserNotFoundError } from '../../../domain/errors/DomainErrors';
import { Logger } from '../../../shared/logger/Logger';

/**
 * @title Use Case.
 * @description Desconecta un usuario.
 */
@injectable()
export class DisconnectUserUseCase {
    constructor(
        @inject('UserRepository') private readonly userRepository: UserRepository,
        @inject('Logger') private readonly logger: Logger
    ) { }

    async execute(userId: string): Promise<UserResponseDTO> {
        this.logger.info(`[DisconnectUser] Disconnecting user: ${userId}`);

        const user = await this.userRepository.findById(userId);

        if (!user) {
            throw new UserNotFoundError(userId);
        }

        user.disconnect();
        await this.userRepository.save(user);

        this.logger.info(`[DisconnectUser] User disconnected: ${userId}`);
        return user.toPrimitives();
    }
}
