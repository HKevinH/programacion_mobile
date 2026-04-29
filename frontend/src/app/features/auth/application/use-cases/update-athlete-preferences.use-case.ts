import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { User } from '../../domain/entities/user.entity';
import { AuthRepository } from '../../domain/repositories/auth.repository';

@Injectable()
export class UpdateAthletePreferencesUseCase {
    constructor(private readonly repository: AuthRepository) { }

    execute(params: {
        favoriteSportIds: string[];
        baseLocation: {
            latitude: number;
            longitude: number;
            city?: string;
            address?: string;
        } | null;
        preferredRadiusKm?: number;
    }): Observable<User> {
        return this.repository.updateAthletePreferences(params);
    }
}
