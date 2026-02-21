import { UserRepository } from "@domain/repositories/UserRepository";
import { Logger } from "@shared/logger/Logger";
import { inject, injectable } from "tsyringe";
import { FirebaseAuthService } from '../../../infrastructure/auth/FirebaseAuthService';

export interface LoginUserDTO {
    email: string;
    password: string;
}

export interface LoginUserResult {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    fullName: string;
    profileImageUrl: string | null;
    role: string;
    athletePreferences: {
        favoriteSportIds: string[];
        baseLocation: {
            latitude: number;
            longitude: number;
            city?: string;
            address?: string;
        } | null;
        updatedAt: Date;
    } | null;
    accessToken: string;
    refreshToken: string;
    expiresIn: string;
}

/**
 * Use case para autenticar un usuario.
 * @title Use Case.
 * @description Este caso de uso se encarga de la lógica para autenticar un usuario
 * usando Firebase Authentication y obtener sus datos de Firestore.
 */

@injectable()
export class LoginUserUseCase {
    constructor(
        @inject('UserRepository') private readonly userRepository: UserRepository,
        @inject('FirebaseAuthService') private readonly authService: FirebaseAuthService,
        @inject('Logger') private readonly logger: Logger
    ) { }

    async execute(dto: LoginUserDTO): Promise<LoginUserResult> {
        this.logger.info(`[LoginUser] Attempting login for: ${dto.email}`);

        const authResult = await this.authService.login(dto.email, dto.password);

        const user = await this.userRepository.findById(authResult.localId);

        if (!user) {
            this.logger.error(`[LoginUser] User authenticated but not found in Firestore: ${authResult.localId}`);
            throw new Error('Usuario no encontrado en el sistema');
        }

        user.connect();
        await this.userRepository.save(user);

        this.logger.info(`[LoginUser] Login successful for: ${dto.email}`);

        const primitives = user.toPrimitives();

        return {
            id: primitives.id,
            email: primitives.email,
            firstName: primitives.firstName,
            lastName: primitives.lastName,
            fullName: primitives.fullName,
            profileImageUrl: primitives.profileImageUrl,
            role: primitives.role,
            athletePreferences: primitives.athletePreferences,
            accessToken: authResult.accessToken,
            refreshToken: authResult.refreshToken,
            expiresIn: authResult.expiresIn,
        };
    }
}
