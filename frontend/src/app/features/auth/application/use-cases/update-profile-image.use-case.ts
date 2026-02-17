import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { AuthRepository } from '../../domain/repositories/auth.repository';

@Injectable()
export class UpdateProfileImageUseCase {
    constructor(private readonly authRepository: AuthRepository) { }

    execute(file: File): Observable<{ profileImageUrl: string }> {
        return this.authRepository.updateProfileImage(file);
    }
}
