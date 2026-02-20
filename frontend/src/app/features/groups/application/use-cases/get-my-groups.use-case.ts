import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Group } from '../../domain/entities/group.entity';
import { GroupRepository } from '../../domain/repositories/group.repository';

@Injectable()
export class GetMyGroupsUseCase {
    constructor(private readonly repository: GroupRepository) { }

    execute(limit?: number): Observable<Group[]> {
        return this.repository.getMyGroups(limit);
    }
}
