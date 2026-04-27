import { Injectable } from '@angular/core';

const ACCESS_TOKEN_KEY = 'auth_access_token';
const REFRESH_TOKEN_KEY = 'auth_refresh_token';

/**
 * TokenService — Infrastructure layer.
 * Manages token persistence in localStorage or sessionStorage.
 */
@Injectable({ providedIn: 'root' })
export class TokenService {

    getAccessToken(): string | null {
        return this.getItem(ACCESS_TOKEN_KEY);
    }

    getRefreshToken(): string | null {
        return this.getItem(REFRESH_TOKEN_KEY);
    }

    setTokens(accessToken: string, refreshToken: string, rememberSession = true): void {
        const primaryStorage = rememberSession ? localStorage : sessionStorage;
        const secondaryStorage = rememberSession ? sessionStorage : localStorage;

        try {
            primaryStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
            primaryStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
            secondaryStorage.removeItem(ACCESS_TOKEN_KEY);
            secondaryStorage.removeItem(REFRESH_TOKEN_KEY);
        } catch {
            console.warn('[TokenService] Unable to persist tokens');
        }
    }

    clearTokens(): void {
        try {
            localStorage.removeItem(ACCESS_TOKEN_KEY);
            localStorage.removeItem(REFRESH_TOKEN_KEY);
            sessionStorage.removeItem(ACCESS_TOKEN_KEY);
            sessionStorage.removeItem(REFRESH_TOKEN_KEY);
        } catch {
            console.warn('[TokenService] Unable to clear tokens');
        }
    }

    hasTokens(): boolean {
        return !!this.getAccessToken();
    }

    isPersistentSession(): boolean {
        try {
            return !!localStorage.getItem(ACCESS_TOKEN_KEY) || !!localStorage.getItem(REFRESH_TOKEN_KEY);
        } catch {
            return false;
        }
    }

    /**
     * Decodifica el payload del JWT sin verificación para leer claims (ej. exp).
     */
    decodePayload(token: string): Record<string, unknown> | null {
        try {
            const parts = token.split('.');
            if (parts.length !== 3) return null;
            const payload = atob(parts[1].replace(/-/g, '+').replace(/_/g, '/'));
            return JSON.parse(payload);
        } catch {
            return null;
        }
    }

    isTokenExpired(token: string): boolean {
        const payload = this.decodePayload(token);
        if (!payload || typeof payload['exp'] !== 'number') return true;
        return Date.now() >= (payload['exp'] as number) * 1000;
    }

    private getItem(key: string): string | null {
        try {
            return localStorage.getItem(key) ?? sessionStorage.getItem(key);
        } catch {
            return null;
        }
    }
}
