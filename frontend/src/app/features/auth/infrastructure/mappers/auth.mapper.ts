import { AuthResponseDto, UserDto } from '../../application/dtos/auth.dto';
import { AuthSession } from '../../domain/entities/auth-session.entity';
import { User, createUser } from '../../domain/entities/user.entity';

/**
 * AuthMapper — Infrastructure layer.
 * Maps between API DTOs and Domain entities.
 * Mantiene la capa de dominio pura del conocimiento de la estructura de la API.
 */
export class AuthMapper {

    static toDomainUser(dto: UserDto): User {
        return createUser({
            id: dto.id,
            email: dto.email,
            displayName: dto.displayName,
            photoUrl: dto.photoUrl,
            role: dto.role as User['role'],
            isActive: dto.isActive,
            createdAt: new Date(dto.createdAt),
            updatedAt: new Date(dto.updatedAt),
        });
    }

    static toDomainSession(dto: AuthResponseDto): AuthSession {
        return {
            user: AuthMapper.toDomainUser(dto),
            accessToken: dto.accessToken,
            refreshToken: dto.refreshToken,
            expiresAt: new Date(Date.now() + dto.expiresIn * 1000),
        };
    }
}
