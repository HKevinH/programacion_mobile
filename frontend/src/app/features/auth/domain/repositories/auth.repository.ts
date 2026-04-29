import { Observable } from 'rxjs';
import { AuthSession } from '../entities/auth-session.entity';
import { User } from '../entities/user.entity';

/**
 * AuthRepository — Domain interface (port).
 * Defines the contract that any infrastructure implementation must fulfill.
 * The domain layer NEVER depends on infrastructure.
 */
export abstract class AuthRepository {
    /**
     * Register a new user.
     */
    abstract register(params: RegisterParams): Observable<AuthSession>;

    /**
     * Login with email and password.
     */
    abstract login(params: LoginParams): Observable<AuthSession>;

    /**
     * Login with Google Sign-In.
     */
    abstract loginWithGoogle(params: LoginWithGoogleParams): Observable<AuthSession>;

    /**
     * Logout the current user.
     */
    abstract logout(): Observable<void>;

    /**
     * Get the currently authenticated user profile.
     */
    abstract getCurrentUser(): Observable<User>;

    /**
     * Refresh the access token using the refresh token.
     */
    abstract refreshToken(refreshToken: string): Observable<AuthSession>;

    /**
     * Upload and update user profile image.
     */
    abstract updateProfileImage(file: File): Observable<{ profileImageUrl: string }>;

    abstract updateAthletePreferences(
        params: UpdateAthletePreferencesParams,
    ): Observable<User>;
}

export interface RegisterParams {
    readonly email: string;
    readonly password: string;
    readonly firstName: string;
    readonly lastName: string;
    readonly birthDate: string;
    readonly role: 'athlete' | 'court_landlord';
}

export interface LoginParams {
    readonly email: string;
    readonly password: string;
    readonly rememberSession?: boolean;
}

export interface LoginWithGoogleParams {
    readonly idToken: string;
    readonly rememberSession?: boolean;
}

export interface LoginWithGoogleParams {
    readonly idToken: string;
}

export interface UpdateAthletePreferencesParams {
    readonly favoriteSportIds: string[];
    readonly baseLocation: {
        latitude: number;
        longitude: number;
        city?: string;
        address?: string;
    } | null;
    readonly preferredRadiusKm?: number;
}
