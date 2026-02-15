import { injectable, inject } from 'tsyringe';
import { UserRepository } from '../../../domain/repositories/UserRepository';
import { UserNotFoundError } from '../../../domain/errors/DomainErrors';
import { Logger } from '../../../shared/logger/Logger';

export interface LogoutUserDTO {
    userId: string;
}

export interface LogoutUserResult {
    userId: string;
    message: string;
}

/**
 * Use case para cerrar sesión de un usuario.
 * @title Use Case.
 * @description Este caso de uso se encarga de la lógica para cerrar sesión:
 * - Actualiza el estado del usuario a offline en la base de datos.
 * - El token se invalida del lado del cliente (Firebase maneja esto).
 */
@injectable()
export class LogoutUserUseCase {
    constructor(
        @inject('UserRepository') private readonly userRepository: UserRepository,
        @inject('Logger') private readonly logger: Logger
    ) { }

    async execute(dto: LogoutUserDTO): Promise<LogoutUserResult> {
        this.logger.info(`[LogoutUser] Processing logout for user: ${dto.userId}`);

        const user = await this.userRepository.findById(dto.userId);

        if (!user) {
            this.logger.warn(`[LogoutUser] User not found: ${dto.userId}`);
            throw new UserNotFoundError(dto.userId);
        }

        user.disconnect();

       await this.userRepository.save(user);

        this.logger.info(`[LogoutUser] User logged out successfully: ${dto.userId}`);

        return {
            userId: dto.userId,
            message: 'Logout successful',
        };
    }
}
