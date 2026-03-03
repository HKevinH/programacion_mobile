import * as admin from 'firebase-admin';
import { Logger } from '../../shared/logger/Logger';
import { envConfig } from '../../shared/env/envConfig';

/**
 * Servicio de autenticación usando Firebase Auth
 * @description Maneja la creación y gestión de usuarios en Firebase Authentication
 */
export interface AuthUserRecord {
    id: string;
    email: string;
    displayName?: string;
    emailVerified: boolean;
}

export interface CreateAuthUserDTO {
    email: string;
    password: string;
    displayName?: string;
}

export interface LoginResult {
    accessToken: string;
    refreshToken: string;
    expiresIn: string;
    localId: string;
    email: string;
}

export interface GoogleLoginResult extends LoginResult {
    displayName?: string;
    photoUrl?: string;
}

interface FirebaseLoginResponse {
    idToken: string;
    refreshToken: string;
    expiresIn: string;
    localId: string;
    email: string;
    error?: {
        message: string;
    };
}

interface FirebaseRefreshResponse {
    idToken: string;
    refresh_token: string;
    expires_in: string;
    error?: {
        message: string;
    };
}

export class FirebaseAuthService {
    private readonly auth: admin.auth.Auth;
    private readonly apiKey: string;

    constructor(
        private readonly logger: Logger
    ) {
        this.auth = admin.auth();
        this.apiKey = envConfig.firebase.apiKey;
    }

    /**
     * Autentica un usuario con email y password usando Firebase Auth REST API
     * @returns Token de autenticación y datos del usuario
     */
    async login(email: string, password: string): Promise<LoginResult> {
        this.logger.info(`[FirebaseAuth] Attempting login for: ${email}`);

        if (!this.apiKey) {
            throw new Error('FIREBASE_API_KEY is not configured');
        }

        const url = `https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${this.apiKey}`;

        try {
            const response = await fetch(url, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    email,
                    password,
                    returnSecureToken: true,
                }),
            });

            const data = await response.json() as FirebaseLoginResponse;

            if (!response.ok) {
                const errorMessage = this.mapFirebaseError(data.error?.message ?? '');
                this.logger.warn(`[FirebaseAuth] Login failed for ${email}: ${errorMessage}`);
                throw new Error(errorMessage);
            }

            this.logger.info(`[FirebaseAuth] Login successful for: ${email}`);

            return {
                accessToken: data.idToken,
                refreshToken: data.refreshToken,
                expiresIn: data.expiresIn,
                localId: data.localId,
                email: data.email,
            };
        } catch (error: any) {
            if (error.message) {
                throw error;
            }
            throw new Error('Error de conexión con el servidor de autenticación');
        }
    }

    /**
     * Refresca el token de acceso usando el refresh token
     */
    async refreshToken(refreshToken: string): Promise<{ accessToken: string; refreshToken: string; expiresIn: string }> {
        this.logger.info(`[FirebaseAuth] Refreshing token`);

        if (!this.apiKey) {
            throw new Error('FIREBASE_API_KEY is not configured');
        }

        const url = `https://securetoken.googleapis.com/v1/token?key=${this.apiKey}`;

        try {
            const response = await fetch(url, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                },
                body: `grant_type=refresh_token&refresh_token=${refreshToken}`,
            });

            const data = await response.json() as FirebaseRefreshResponse;

            if (!response.ok) {
                throw new Error('Token inválido o expirado');
            }

            return {
                accessToken: data.idToken,
                refreshToken: data.refresh_token,
                expiresIn: data.expires_in,
            };
        } catch (error: any) {
            this.logger.error(`[FirebaseAuth] Error refreshing token: ${error.message}`);
            throw new Error('No se pudo refrescar el token');
        }
    }

    /**
     * Autentica un usuario con Google Sign-In
     * @param idToken - El token de ID de Google (del cliente)
     * @returns Datos del usuario y tokens de sesión
     */
    async loginWithGoogle(idToken: string): Promise<GoogleLoginResult> {
        this.logger.info(`[FirebaseAuth] Attempting Google Sign-In`);

        try {
            // Verificar el token de Google
            const decodedToken = await this.auth.verifyIdToken(idToken);
            
            const uid = decodedToken.uid;
            const email = decodedToken.email;
            const displayName = decodedToken.name || undefined;
            const photoUrl = decodedToken.picture || undefined;

            if (!email) {
                throw new Error('El token de Google no contiene un email');
            }

            this.logger.info(`[FirebaseAuth] Google token verified for: ${email}`);

            // Generar tokens personalizados para nuestra app
            const customToken = await this.auth.createCustomToken(uid);

            // Intercambiar custom token por ID token
            const url = `https://identitytoolkit.googleapis.com/v1/accounts:signInWithCustomToken?key=${this.apiKey}`;

            const response = await fetch(url, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    token: customToken,
                    returnSecureToken: true,
                }),
            });

            const data = await response.json() as FirebaseLoginResponse;

            if (!response.ok) {
                const errorMessage = this.mapFirebaseError(data.error?.message ?? '');
                this.logger.warn(`[FirebaseAuth] Google custom token exchange failed: ${errorMessage}`);
                throw new Error(errorMessage);
            }

            this.logger.info(`[FirebaseAuth] Google Sign-In successful for: ${email}`);

            return {
                accessToken: data.idToken,
                refreshToken: data.refreshToken,
                expiresIn: data.expiresIn,
                localId: data.localId,
                email: data.email,
                displayName,
                photoUrl,
            };
        } catch (error: any) {
            this.logger.error(`[FirebaseAuth] Google Sign-In error: ${error.message}`);
            if (error.code === 'auth/invalid-id-token') {
                throw new Error('Token de Google inválido');
            }
            if (error.code === 'auth/id-token-expired') {
                throw new Error('Token de Google expirado');
            }
            throw new Error(`Error de autenticación con Google: ${error.message}`);
        }
    }

    private mapFirebaseError(errorCode: string): string {
        const errorMap: Record<string, string> = {
            'EMAIL_NOT_FOUND': 'No existe una cuenta con este email',
            'INVALID_PASSWORD': 'Contraseña incorrecta',
            'INVALID_LOGIN_CREDENTIALS': 'Email o contraseña incorrectos',
            'USER_DISABLED': 'Esta cuenta ha sido deshabilitada',
            'TOO_MANY_ATTEMPTS_TRY_LATER': 'Demasiados intentos fallidos. Intente más tarde',
            'INVALID_EMAIL': 'El formato del email es inválido',
        };

        return errorMap[errorCode] || 'Error de autenticación';
    }

    /**
     * Crea un usuario en Firebase Authentication
     * @returns El UID del usuario creado
     */
    async createUser(dto: CreateAuthUserDTO): Promise<AuthUserRecord> {
        this.logger.info(`[FirebaseAuth] Creating user with email: ${dto.email}`);

        try {
            const userRecord = await this.auth.createUser({
                email: dto.email,
                password: dto.password,
                displayName: dto.displayName,
                emailVerified: false,
            });

            this.logger.info(`[FirebaseAuth] User created with UID: ${userRecord.uid}`);

            return {
                id: userRecord.uid,
                email: userRecord.email!,
                displayName: userRecord.displayName,
                emailVerified: userRecord.emailVerified,
            };
        } catch (error: any) {
            this.logger.error(`[FirebaseAuth] Error creating user: ${error.message}`);

            if (error.code === 'auth/email-already-exists') {
                throw new Error('El email ya está registrado en el sistema');
            }
            if (error.code === 'auth/invalid-email') {
                throw new Error('El formato del email es inválido');
            }
            if (error.code === 'auth/weak-password') {
                throw new Error('La contraseña es muy débil. Debe tener al menos 6 caracteres');
            }

            throw new Error(`Error al crear usuario: ${error.message}`);
        }
    }


    async getUserByUid(uid: string): Promise<AuthUserRecord | null> {
        try {
            const userRecord = await this.auth.getUser(uid);
            return {
                id: userRecord.uid,
                email: userRecord.email!,
                displayName: userRecord.displayName,
                emailVerified: userRecord.emailVerified,
            };
        } catch (error: any) {
            if (error.code === 'auth/user-not-found') {
                return null;
            }
            throw error;
        }
    }

    async getUserByEmail(email: string): Promise<AuthUserRecord | null> {
        try {
            const userRecord = await this.auth.getUserByEmail(email);
            return {
                id: userRecord.uid,
                email: userRecord.email!,
                displayName: userRecord.displayName,
                emailVerified: userRecord.emailVerified,
            };
        } catch (error: any) {
            if (error.code === 'auth/user-not-found') {
                return null;
            }
            throw error;
        }
    }

    async deleteUser(uid: string): Promise<void> {
        this.logger.info(`[FirebaseAuth] Deleting user with UID: ${uid}`);
        await this.auth.deleteUser(uid);
        this.logger.info(`[FirebaseAuth] User deleted: ${uid}`);
    }
}
