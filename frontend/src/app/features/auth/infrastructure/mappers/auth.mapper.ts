import { AuthResponseDto, UserDto } from '../../application/dtos/auth.dto';
import { AuthSession } from '../../domain/entities/auth-session.entity';
import { User, createUser } from '../../domain/entities/user.entity';

/**
 * AuthMapper — Infrastructure layer.
 * Maps between API DTOs and Domain entities.
 * Mantiene la capa de dominio pura del conocimiento de la estructura de la API.
 */
export class AuthMapper {
    private static getDisplayName(dto: UserDto | AuthResponseDto): string {
        if (dto.displayName && dto.displayName.trim().length > 0) {
            return dto.displayName;
        }
        if (dto.fullName && dto.fullName.trim().length > 0) {
            return dto.fullName;
        }
        if (dto.firstName || dto.lastName) {
            return `${dto.firstName ?? ''} ${dto.lastName ?? ''}`.trim();
        }
        return dto.email;
    }

    static toDomainUser(dto: UserDto): User {
        return createUser({
            id: dto.id ?? dto.uid ?? '',
            email: dto.email,
            displayName: this.getDisplayName(dto),
            profileImageUrl: dto.profileImageUrl ?? dto.photoUrl,
            photoUrl: dto.profileImageUrl ?? dto.photoUrl,
            role: dto.role as User['role'],
            athletePreferences: dto.athletePreferences
                ? {
                    favoriteSportIds: dto.athletePreferences.favoriteSportIds ?? [],
                    baseLocation: dto.athletePreferences.baseLocation ?? null,
                    preferredRadiusKm: dto.athletePreferences.preferredRadiusKm ?? 15,
                    updatedAt: dto.athletePreferences.updatedAt
                        ? new Date(dto.athletePreferences.updatedAt)
                        : new Date(),
                }
                : null,
            isActive: dto.isActive,
            createdAt: dto.createdAt ? new Date(dto.createdAt) : new Date(),
            updatedAt: dto.updatedAt ? new Date(dto.updatedAt) : new Date(),
        });
    }

    static toDomainSession(dto: AuthResponseDto): AuthSession {
        const expiresInSeconds = typeof dto.expiresIn === 'string'
            ? parseInt(dto.expiresIn, 10)
            : dto.expiresIn;

        return {
            user: AuthMapper.toDomainUser({
                ...dto,
                displayName: this.getDisplayName(dto),
                profileImageUrl: dto.profileImageUrl ?? dto.photoUrl,
                photoUrl: dto.profileImageUrl ?? dto.photoUrl,
            }),
            accessToken: dto.accessToken,
            refreshToken: dto.refreshToken,
            expiresAt: new Date(Date.now() + (Number.isFinite(expiresInSeconds) ? expiresInSeconds : 3600) * 1000),
        };
    }
}
