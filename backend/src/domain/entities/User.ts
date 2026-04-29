import { v4 as uuidv4 } from 'uuid';
import { Email } from '../value-objects/Email';

/**
 * @title Entity.
 * @description Representa un usuario.
 */


export enum UserRole {
    USER = 'user',
    ADMIN = 'admin',
    ATHLETE = 'athlete',
    COURT_LANDLORD = 'court_landlord',
}

export interface AthleteBaseLocation {
    latitude: number;
    longitude: number;
    city?: string;
    address?: string;
}

export interface AthletePreferences {
    favoriteSportIds: string[];
    baseLocation: AthleteBaseLocation | null;
    preferredRadiusKm: number;
    updatedAt: Date;
}

export interface UserProps {
    id?: string;
    firstName: string;
    lastName: string;
    email: string;
    birthDate: Date;
    profileImageUrl?: string | null;
    isOnline?: boolean;
    createdAt?: Date;
    updatedAt?: Date;
    lastSeen?: Date | null;
    role: UserRole;
    athletePreferences?: AthletePreferences | null;
}

export class User {
    private readonly _id: string;
    private readonly _firstName: string;
    private readonly _lastName: string;
    private readonly _email: Email;
    private readonly _birthDate: Date;
    private _profileImageUrl: string | null;
    private _isOnline: boolean;
    private readonly _createdAt: Date;
    private _updatedAt: Date;
    private _lastSeen: Date | null;
    private readonly _role: UserRole;
    private _athletePreferences: AthletePreferences | null;

    private constructor(props: {
        id: string;
        firstName: string;
        lastName: string;
        email: Email;
        birthDate: Date;
        profileImageUrl: string | null;
        isOnline: boolean;
        createdAt: Date;
        updatedAt: Date;
        lastSeen: Date | null;
        role: UserRole;
        athletePreferences: AthletePreferences | null;
    }) {
        this._id = props.id;
        this._firstName = props.firstName;
        this._lastName = props.lastName;
        this._email = props.email;
        this._birthDate = props.birthDate;
        this._profileImageUrl = props.profileImageUrl;
        this._isOnline = props.isOnline;
        this._createdAt = props.createdAt;
        this._updatedAt = props.updatedAt;
        this._lastSeen = props.lastSeen;
        this._role = props.role;
        this._athletePreferences = props.athletePreferences;
    }

    static create(props: UserProps): User {
        const email = Email.create(props.email);

        if (!props.firstName || props.firstName.trim().length < 2) {
            throw new Error('First name must be at least 2 characters long');
        }

        if (!props.lastName || props.lastName.trim().length < 2) {
            throw new Error('Last name must be at least 2 characters long');
        }

        if (!props.birthDate) {
            throw new Error('Birth date is required');
        }

        const birthDate = props.birthDate instanceof Date ? props.birthDate : new Date(props.birthDate);
        const today = new Date();
        const age = today.getFullYear() - birthDate.getFullYear();
        
        if (age < 13 || age > 120) {
            throw new Error('User must be between 13 and 120 years old');
        }

        return new User({
            id: props.id ?? uuidv4(),
            firstName: props.firstName.trim(),
            lastName: props.lastName.trim(),
            email,
            birthDate,
            profileImageUrl: props.profileImageUrl?.trim() || null,
            isOnline: props.isOnline ?? false,
            createdAt: props.createdAt ?? new Date(),
            updatedAt: props.updatedAt ?? new Date(),
            lastSeen: props.lastSeen ?? null,
            role: props.role ?? UserRole.USER,
            athletePreferences: this.normalizeAthletePreferences(props.athletePreferences),
        });
    }

    private static normalizeAthletePreferences(
        rawPreferences?: AthletePreferences | null,
    ): AthletePreferences | null {
        if (!rawPreferences) {
            return null;
        }

        const uniqueSportIds = Array.from(
            new Set(
                (rawPreferences.favoriteSportIds ?? [])
                    .map((id) => id.trim())
                    .filter((id) => id.length > 0),
            ),
        );

        const rawLocation = rawPreferences.baseLocation;
        const baseLocation = rawLocation
            ? {
                latitude: Number(rawLocation.latitude),
                longitude: Number(rawLocation.longitude),
                city: rawLocation.city?.trim() || undefined,
                address: rawLocation.address?.trim() || undefined,
            }
            : null;
        const rawPreferredRadiusKm = Number((rawPreferences as { preferredRadiusKm?: unknown }).preferredRadiusKm);
        const preferredRadiusKm = Number.isFinite(rawPreferredRadiusKm)
            ? rawPreferredRadiusKm
            : 15;

        if (baseLocation) {
            if (Number.isNaN(baseLocation.latitude) || baseLocation.latitude < -90 || baseLocation.latitude > 90) {
                throw new Error('Invalid athlete base latitude');
            }
            if (Number.isNaN(baseLocation.longitude) || baseLocation.longitude < -180 || baseLocation.longitude > 180) {
                throw new Error('Invalid athlete base longitude');
            }
        }
        if (Number.isNaN(preferredRadiusKm) || preferredRadiusKm < 1 || preferredRadiusKm > 100) {
            throw new Error('Invalid preferred radius km');
        }

        return {
            favoriteSportIds: uniqueSportIds,
            baseLocation,
            preferredRadiusKm: Math.round(preferredRadiusKm),
            updatedAt: rawPreferences.updatedAt instanceof Date
                ? rawPreferences.updatedAt
                : new Date(rawPreferences.updatedAt),
        };
    }

    // --- Getters ---
    get id(): string {
        return this._id;
    }

    get firstName(): string {
        return this._firstName;
    }

    get lastName(): string {
        return this._lastName;
    }

    get fullName(): string {
        return `${this._firstName} ${this._lastName}`;
    }

    get email(): Email {
        return this._email;
    }

    get birthDate(): Date {
        return this._birthDate;
    }

    get isOnline(): boolean {
        return this._isOnline;
    }

    get profileImageUrl(): string | null {
        return this._profileImageUrl;
    }

    // Compatibilidad con código existente.
    get photoUrl(): string | null {
        return this._profileImageUrl;
    }

    get createdAt(): Date {
        return this._createdAt;
    }

    get updatedAt(): Date {
        return this._updatedAt;
    }

    get lastSeen(): Date | null {
        return this._lastSeen;
    }

    get role(): UserRole {
        return this._role;
    }

    get athletePreferences(): AthletePreferences | null {
        return this._athletePreferences;
    }

    // --- Domain behavior ---
    connect(): void {
        this._isOnline = true;
        this._updatedAt = new Date();
    }

    disconnect(): void {
        const now = new Date();
        this._isOnline = false;
        this._updatedAt = now;
        this._lastSeen = now;
    }

    updateProfileImage(profileImageUrl: string): void {
        if (!profileImageUrl || !profileImageUrl.trim()) {
            throw new Error('Profile image URL is required');
        }

        this._profileImageUrl = profileImageUrl.trim();
        this._updatedAt = new Date();
    }

    updateAthletePreferences(input: {
        favoriteSportIds: string[];
        baseLocation: AthleteBaseLocation | null;
        preferredRadiusKm: number;
    }): void {
        this._athletePreferences = User.normalizeAthletePreferences({
            favoriteSportIds: input.favoriteSportIds,
            baseLocation: input.baseLocation,
            preferredRadiusKm: input.preferredRadiusKm,
            updatedAt: new Date(),
        });
        this._updatedAt = new Date();
    }

    // --- Serialization ---
    toPrimitives() {
        return {
            id: this._id,
            firstName: this._firstName,
            lastName: this._lastName,
            fullName: this.fullName,
            email: this._email.value,
            birthDate: this._birthDate,
            profileImageUrl: this._profileImageUrl,
            isOnline: this._isOnline,
            createdAt: this._createdAt,
            updatedAt: this._updatedAt,
            lastSeen: this._lastSeen,
            role: this._role,
            athletePreferences: this._athletePreferences,
        };
    }
}
