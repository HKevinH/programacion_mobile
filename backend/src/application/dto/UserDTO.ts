/**
 * DTO para la conexión de un usuario
 */
export interface ConnectUserDTO {
    email: string;
    socketId?: string;
}

export interface AthleteBaseLocationDTO {
    latitude: number;
    longitude: number;
    city?: string;
    address?: string;
}

export interface AthletePreferencesDTO {
    favoriteSportIds: string[];
    baseLocation: AthleteBaseLocationDTO | null;
    preferredRadiusKm: number;
    updatedAt: Date;
}

/**
 * DTO para la respuesta de un usuario
 */
export interface UserResponseDTO {
    id: string;
    firstName: string;
    lastName: string;
    fullName: string;
    email: string;
    birthDate: Date;
    profileImageUrl: string | null;
    isOnline: boolean;
    role: string;
    athletePreferences: AthletePreferencesDTO | null;
    createdAt: Date;
    updatedAt: Date;
    lastSeen: Date | null;
}
