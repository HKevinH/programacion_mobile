import { injectable, inject } from 'tsyringe';
import { UserRepository } from '../../../domain/repositories/UserRepository';
import { ConnectUserDTO, UserResponseDTO } from '../../dto/UserDTO';
import { Logger } from '../../../shared/logger/Logger';

/**
 * @title Use Case
 * @description Connecta un usuario (registro o re-conexion).
 * @follows Single Responsibility Principle
 */
@injectable()
export class ConnectUserUseCase {
    constructor(
        @inject('UserRepository') private readonly userRepository: UserRepository,
        @inject('Logger') private readonly logger: Logger
    ) { }

    async execute(dto: ConnectUserDTO): Promise<UserResponseDTO | null> {
        this.logger.info(`[ConnectUser] Attempting to connect user: ${dto.email}`);

        const existingUser = await this.userRepository.findByEmail(dto.email);

        if (existingUser) {
            existingUser.connect();
            await this.userRepository.save(existingUser);
            this.logger.info(`[ConnectUser] User reconnected: ${existingUser.id}`);
            return existingUser.toPrimitives();
        }

        return null;
        // const user = User.create({
        //     firstName: dto.firstName,
        //     lastName: dto.lastName,
        //     email: dto.email,
        //     birthDate: dto.birthDate,
        //     isOnline: true,
        // });

        // await this.userRepository.save(user);
        // this.logger.info(`[ConnectUser] New user created and connected: ${user.id}`);

        // return user.toPrimitives();
    }
}
