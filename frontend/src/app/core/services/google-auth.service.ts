import { Injectable } from '@angular/core';
import { FirebaseApp } from '@angular/fire/app';
import { Auth, signInWithPopup, GoogleAuthProvider, signOut, User } from '@angular/fire/auth';
import { from, Observable } from 'rxjs';

/**
 * GoogleAuthService — Infrastructure layer.
 * Handles Google Sign-In using Firebase Authentication.
 */
@Injectable({
    providedIn: 'root',
})
export class GoogleAuthService {
    constructor(private readonly auth: Auth) {}

    /**
     * Inicia sesión con Google usando popup
     * @returns El ID token de Google
     */
    async signInWithGoogle(): Promise<string> {
        const provider = new GoogleAuthProvider();
        
        // Solicitar scopes adicionales si es necesario
        provider.addScope('profile');
        provider.addScope('email');

        const result = await signInWithPopup(this.auth, provider);
        
        // Obtener ID token
        const idToken = await result.user.getIdToken();
        
        return idToken;
    }

    /**
     * Cierra la sesión de Google
     */
    async signOut(): Promise<void> {
        await signOut(this.auth);
    }

    /**
     * Obtiene el usuario actual
     */
    getCurrentUser(): User | null {
        return this.auth.currentUser;
    }
}
