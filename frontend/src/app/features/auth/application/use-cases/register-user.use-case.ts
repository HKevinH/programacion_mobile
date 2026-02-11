import { Injectable } from '@angular/core';
import { Observable, throwError } from 'rxjs';
import { AuthSession } from '../../domain/entities/auth-session.entity';
import { AuthRepository, RegisterParams } from '../../domain/repositories/auth.repository';
import { AuthValidators } from '../validators/auth.validators';

/**
 * RegisterUserUseCase — Application layer.
 * Orchestrates registration: validates input, delegates to repository.
 */
@Injectable()
export class RegisterUserUseCase {
    constructor(private readonly authRepository: AuthRepository) { }

    execute(email: string, password: string, displayName: string, lastName: string, birthDate: string): Observable<AuthSession> {
        const errors = AuthValidators.validateRegister(email, password, displayName, lastName, birthDate);
        if (errors.length > 0) {
            return throwError(() => new Error(errors.join('\n')));
        }

        const params: RegisterParams = {
            email: email.trim().toLowerCase(),
            password,
            firstName: displayName.trim(),
            lastName: lastName.trim(),
            birthDate: birthDate.trim(),
        };

        return this.authRepository.register(params);
    }
}
