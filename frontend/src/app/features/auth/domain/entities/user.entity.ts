export interface AthleteBaseLocation {
    readonly latitude: number;
    readonly longitude: number;
    readonly city?: string;
    readonly address?: string;
}

export interface AthletePreferences {
    readonly favoriteSportIds: string[];
    readonly baseLocation: AthleteBaseLocation | null;
    readonly preferredRadiusKm: number;
    readonly updatedAt: Date;
}

/**
 * User Entity — Domain layer.
 * Puro objeto de dominio, sin dependencias de framework.
 */
export interface User {
    readonly id: string;
    readonly email: string;
    readonly displayName: string;
    readonly profileImageUrl?: string;
    readonly photoUrl?: string;
    readonly role: UserRole;
    readonly athletePreferences?: AthletePreferences | null;
    readonly isActive: boolean;
    readonly createdAt: Date;
    readonly updatedAt: Date;
}

export type UserRole = 'user' | 'admin' | 'athlete' | 'court_landlord';

/**
 * Función factory para crear un User de dominio a partir de datos crudos.
 */
export function createUser(data: Partial<User> & Pick<User, 'id' | 'email'>): User {
    return {
        id: data.id,
        email: data.email,
        displayName: data.displayName ?? data.email.split('@')[0],
        profileImageUrl: data.profileImageUrl ?? data.photoUrl,
        photoUrl: data.photoUrl ?? data.profileImageUrl,
        role: data.role ?? 'user',
        athletePreferences: data.athletePreferences
            ? {
                favoriteSportIds: data.athletePreferences.favoriteSportIds ?? [],
                baseLocation: data.athletePreferences.baseLocation ?? null,
                preferredRadiusKm: data.athletePreferences.preferredRadiusKm ?? 15,
                updatedAt: data.athletePreferences.updatedAt
                    ? new Date(data.athletePreferences.updatedAt)
                    : new Date(),
            }
            : null,
        isActive: data.isActive ?? true,
        createdAt: data.createdAt ? new Date(data.createdAt) : new Date(),
        updatedAt: data.updatedAt ? new Date(data.updatedAt) : new Date(),
    };
}
