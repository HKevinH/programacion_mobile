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
    role: UserRole;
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
    private readonly _role: UserRole;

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
        role: UserRole;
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
        this._role = props.role;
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
            role: props.role ?? UserRole.USER,
        });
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

    get role(): UserRole {
        return this._role;
    }

    // --- Domain behavior ---
    connect(): void {
        this._isOnline = true;
        this._updatedAt = new Date();
    }

    disconnect(): void {
        this._isOnline = false;
        this._updatedAt = new Date();
    }

    updateProfileImage(profileImageUrl: string): void {
        if (!profileImageUrl || !profileImageUrl.trim()) {
            throw new Error('Profile image URL is required');
        }

        this._profileImageUrl = profileImageUrl.trim();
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
            role: this._role,
        };
    }
}
