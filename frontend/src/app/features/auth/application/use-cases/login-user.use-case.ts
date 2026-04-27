import { Injectable } from '@angular/core';
import { Observable, throwError } from 'rxjs';
import { AuthSession } from '../../domain/entities/auth-session.entity';
import { AuthRepository, LoginParams } from '../../domain/repositories/auth.repository';
import { AuthValidators } from '../validators/auth.validators';

/**
 * LoginUserUseCase — Application layer.
 * Orchestrates login: Valida los datos de entrada, delega al repositorio.
 */
@Injectable()
export class LoginUserUseCase {
    constructor(private readonly authRepository: AuthRepository) { }

    execute(email: string, password: string, rememberSession = true): Observable<AuthSession> {
        const errors = AuthValidators.validateLogin(email, password);
        if (errors.length > 0) {
            return throwError(() => new Error(errors.join('\n')));
        }

        const params: LoginParams = {
            email: email.trim().toLowerCase(),
            password,
            rememberSession,
        };

        return this.authRepository.login(params);
    }
}
