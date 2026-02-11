import { User } from './user.entity';

/**
 * AuthSession Entity — Domain layer.
 * Representa una sesión autenticada con tokens.
 */
export interface AuthSession {
    readonly user: User;
    readonly accessToken: string;
    readonly refreshToken: string;
    readonly expiresAt: Date;
}

/**
 * Verifica si la sesión ha expirado.
 */
export function isSessionExpired(session: AuthSession): boolean {
    return new Date() >= session.expiresAt;
}

/**
 * Verifica si la sesión necesita un refresh (5 min antes de la expiración).
 */
export function shouldRefreshSession(session: AuthSession, bufferMs: number = 5 * 60 * 1000): boolean {
    return new Date().getTime() >= session.expiresAt.getTime() - bufferMs;
}
