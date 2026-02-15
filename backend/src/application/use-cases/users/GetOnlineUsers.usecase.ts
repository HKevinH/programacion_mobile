import { injectable, inject } from 'tsyringe';
import { UserRepository } from '../../../domain/repositories/UserRepository';
import { UserResponseDTO } from '../../dto/UserDTO';
import { Logger } from '../../../shared/logger/Logger';

/**
 * @title Use Case.
 * @description Obtiene todos los usuarios en línea.
 */
@injectable()
export class GetOnlineUsersUseCase {
    constructor(
        @inject('UserRepository') private readonly userRepository: UserRepository,
        @inject('Logger') private readonly logger: Logger
    ) { }

    async execute(): Promise<UserResponseDTO[]> {
        const users = await this.userRepository.findOnlineUsers();
        return users.map((user) => user.toPrimitives());
    }
}
