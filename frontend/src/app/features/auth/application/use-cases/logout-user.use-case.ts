import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { AuthRepository } from '../../domain/repositories/auth.repository';

/**
 * LogoutUserUseCase — Application layer.
 * Orchestrates logout by delegating to repository.
 */
@Injectable()
export class LogoutUserUseCase {
    constructor(private readonly authRepository: AuthRepository) { }

    execute(): Observable<void> {
        return this.authRepository.logout();
    }
}
