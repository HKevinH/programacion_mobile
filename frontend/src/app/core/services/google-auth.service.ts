import { Injectable } from '@angular/core';
import { initializeApp, getApp, getApps } from 'firebase/app';
import { Auth, GoogleAuthProvider, User, getAuth, signInWithPopup, signOut } from 'firebase/auth';
import { environment } from 'src/environments/environment';

/**
 * GoogleAuthService - Infrastructure layer.
 * Handles Google Sign-In using Firebase Authentication.
 */
@Injectable({
    providedIn: 'root',
})
export class GoogleAuthService {
    private readonly auth: Auth;

    constructor() {
        const app = getApps().length ? getApp() : initializeApp(environment.firebase);
        this.auth = getAuth(app);
    }

    /**
     * Starts Google Sign-In with popup.
     * @returns Firebase ID token
     */
    async signInWithGoogle(): Promise<string> {
        const provider = new GoogleAuthProvider();
        provider.addScope('profile');
        provider.addScope('email');

        const result = await signInWithPopup(this.auth, provider);
        return result.user.getIdToken();
    }

    /**
     * Signs out from Firebase auth session.
     */
    async signOut(): Promise<void> {
        await signOut(this.auth);
    }

    /**
     * Returns current authenticated user.
     */
    getCurrentUser(): User | null {
        return this.auth.currentUser;
    }
}
