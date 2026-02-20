import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Group } from '../../domain/entities/group.entity';
import { GroupRepository } from '../../domain/repositories/group.repository';

@Injectable()
export class UpdateGroupReservationUseCase {
    constructor(private readonly repository: GroupRepository) { }

    execute(groupId: string, courtReservationId: string | null, courtId?: string | null): Observable<Group> {
        return this.repository.updateReservation(groupId, courtReservationId, courtId);
    }
}
