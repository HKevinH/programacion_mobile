import { Injectable } from '@angular/core';
import { Observable, throwError } from 'rxjs';
import { AuthSession } from '../../domain/entities/auth-session.entity';
import { AuthRepository, LoginWithGoogleParams } from '../../domain/repositories/auth.repository';

/**
 * LoginWithGoogleUseCase — Application layer.
 * Orchestrates Google Sign-In: Recibe el token de Google del cliente, lo envía al backend.
 */
@Injectable({ providedIn: 'root' })
export class LoginWithGoogleUseCase {
    constructor(private readonly authRepository: AuthRepository) { }

    execute(idToken: string, rememberSession = true): Observable<AuthSession> {
        if (!idToken || idToken.trim().length === 0) {
            return throwError(() => new Error('Token de Google requerido'));
        }

        const params: LoginWithGoogleParams = {
            idToken: idToken.trim(),
            rememberSession,
        };

        return this.authRepository.loginWithGoogle(params);
    }
}
