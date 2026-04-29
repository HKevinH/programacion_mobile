import { UserRepository } from "@domain/repositories/UserRepository";
import { Logger } from "@shared/logger/Logger";
import { inject, injectable } from "tsyringe";
import { FirebaseAuthService } from 'infrastructure/auth/FirebaseAuthService';
import { User, UserRole } from "domain/entities/User";

export interface LoginWithGoogleDTO {
    idToken: string;
}

export interface LoginWithGoogleResult {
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
    isNewUser?: boolean;
}

/**
 * Use case para autenticar un usuario con Google Sign-In.
 * @description Este caso de uso se encarga de la lógica para autenticar un usuario
 * usando Google Sign-In de Firebase Authentication.
 */

@injectable()
export class LoginWithGoogleUseCase {
    constructor(
        @inject('UserRepository') private readonly userRepository: UserRepository,
        @inject('FirebaseAuthService') private readonly authService: FirebaseAuthService,
        @inject('Logger') private readonly logger: Logger
    ) { }

    async execute(dto: LoginWithGoogleDTO): Promise<LoginWithGoogleResult> {
        this.logger.info(`[LoginWithGoogle] Attempting Google Sign-In`);

        const googleResult = await this.authService.loginWithGoogle(dto.idToken);

        let user = await this.userRepository.findById(googleResult.localId);

        let isNewUser = false;

        if (!user) {
            this.logger.info(`[LoginWithGoogle] Creating new user for: ${googleResult.email}`);

            const nameParts = this.parseDisplayName(googleResult.displayName);

            user = User.create({
                id: googleResult.localId,
                email: googleResult.email,
                firstName: nameParts.firstName,
                lastName: nameParts.lastName,
                role: UserRole.ATHLETE,
                profileImageUrl: googleResult.photoUrl || null,
                birthDate: new Date(0),
            });

            await this.userRepository.save(user);
            isNewUser = true;
        } else {
            if (googleResult.photoUrl && user.profileImageUrl !== googleResult.photoUrl) {
                user.updateProfileImage(googleResult.photoUrl);
                await this.userRepository.save(user);
            }
        }

        user.connect();
        await this.userRepository.save(user);

        this.logger.info(`[LoginWithGoogle] Google Sign-In successful for: ${googleResult.email}`);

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
            accessToken: googleResult.accessToken,
            refreshToken: googleResult.refreshToken,
            expiresIn: googleResult.expiresIn,
            isNewUser,
        };
    }

    /**
     * Parsea el displayName de Google para obtener firstName y lastName
     */
    private parseDisplayName(displayName?: string): { firstName: string; lastName: string } {
        //Si no hay nombre, devuelve valores válidos para tu dominio
        if (!displayName) {
            return { firstName: 'Usuario', lastName: 'NA' };
        }

        const parts = displayName.trim().split(/\s+/);

        // Si solo tiene un nombre, el apellido debe ser válido
        if (parts.length === 1) {
            return { firstName: parts[0], lastName: 'NA' };
        }

        const lastName = parts.pop();
        const firstName = parts.join(' ');

        // Asegurar que lastName nunca sea vacío
        return { firstName, lastName: lastName || 'NA' };
    }
}
