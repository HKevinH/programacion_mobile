import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { User } from '../../domain/entities/user.entity';
import { AuthRepository } from '../../domain/repositories/auth.repository';

@Injectable()
export class GetCurrentUserUseCase {
    constructor(private readonly authRepository: AuthRepository) {}

    execute(): Observable<User> {
        return this.authRepository.getCurrentUser();
    }
}
