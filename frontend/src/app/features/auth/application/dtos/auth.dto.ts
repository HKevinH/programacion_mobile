/**
 * DTOs for the Auth feature — Application layer.
 * Transferencia de datos entre capas.
 */

export interface RegisterRequestDto {
    readonly email: string;
    readonly password: string;
    readonly displayName: string;
}

export interface LoginRequestDto {
    readonly email: string;
    readonly password: string;
}

export interface AuthResponseDto {
    readonly id: string;
    readonly uid?: string;
    readonly email: string;
    readonly displayName?: string;
    readonly firstName?: string;
    readonly lastName?: string;
    readonly fullName?: string;
    readonly profileImageUrl?: string;
    readonly photoUrl?: string;
    readonly role?: string;
    readonly athletePreferences?: {
        favoriteSportIds: string[];
        baseLocation: {
            latitude: number;
            longitude: number;
            city?: string;
            address?: string;
        } | null;
        preferredRadiusKm: number;
        updatedAt: string;
    } | null;
    readonly isActive?: boolean;
    readonly createdAt?: string;
    readonly updatedAt?: string;
    readonly accessToken: string;
    readonly refreshToken: string;
    readonly expiresIn: number | string;
}

export interface UserDto {
    readonly id: string;
    readonly uid?: string;
    readonly email: string;
    readonly displayName?: string;
    readonly firstName?: string;
    readonly lastName?: string;
    readonly fullName?: string;
    readonly profileImageUrl?: string;
    readonly photoUrl?: string;
    readonly role?: string;
    readonly athletePreferences?: {
        favoriteSportIds: string[];
        baseLocation: {
            latitude: number;
            longitude: number;
            city?: string;
            address?: string;
        } | null;
        preferredRadiusKm: number;
        updatedAt: string;
    } | null;
    readonly isActive?: boolean;
    readonly createdAt?: string;
    readonly updatedAt?: string;
}

export interface ApiResponse<T> {
    data: T;
    message: string;
    status: string;
    statusCode: number;
}
