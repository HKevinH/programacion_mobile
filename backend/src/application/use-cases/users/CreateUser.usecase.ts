import { UserRepository } from "@domain/repositories/UserRepository";
import { Logger } from "@shared/logger/Logger";
import { inject, injectable } from "tsyringe";
import { User, UserRole } from '../../../domain/entities/User';
import { FirebaseAuthService } from '../../../infrastructure/auth/FirebaseAuthService';

export interface CreateUserDTO {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
    birthDate: string; // ISO date string
    role: UserRole;
}

export interface CreateUserResult {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    fullName: string;
    role: UserRole;
}

/**
 * Use case para crear un nuevo usuario.
 * @title Use Case.
 * @description Este caso de uso se encarga de la lógica para crear un nuevo usuario.
 * Primero crea el usuario en Firebase Authentication y luego guarda los datos adicionales en Firestore.
 */

@injectable()
export class CreateUserUseCase {
    constructor(
        @inject('UserRepository') private readonly userRepository: UserRepository,
        @inject('FirebaseAuthService') private readonly authService: FirebaseAuthService,
        @inject('Logger') private readonly logger: Logger
    ) { }

    async execute(dto: CreateUserDTO): Promise<CreateUserResult> {
        this.logger.info(`[CreateUser] Attempting to create user with email: ${dto.email}`);

        const fullName = `${dto.firstName} ${dto.lastName}`;

        const authUser = await this.authService.createUser({
            email: dto.email,
            password: dto.password,
            displayName: fullName,
        });

        try {
            const user = User.create({
                id: authUser.id,
                firstName: dto.firstName,
                lastName: dto.lastName,
                email: dto.email,
                birthDate: new Date(dto.birthDate),
                isOnline: false,
                role: dto.role,
            });

            await this.userRepository.save(user);
            this.logger.info(`[CreateUser] User created with ID: ${authUser.id}`);

            return {
                id: authUser.id,
                email: authUser.email,
                firstName: dto.firstName,
                lastName: dto.lastName,
                fullName,
                role: dto.role,
            };
        } catch (error) {
            this.logger.error(`[CreateUser] Error saving to Firestore, rolling back Auth user`);
            await this.authService.deleteUser(authUser.id);
            throw error;
        }
    }
}
