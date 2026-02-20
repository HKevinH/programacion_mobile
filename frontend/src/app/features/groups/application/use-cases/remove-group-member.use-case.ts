import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { GroupRepository } from '../../domain/repositories/group.repository';

@Injectable()
export class RemoveGroupMemberUseCase {
    constructor(private readonly repository: GroupRepository) { }

    execute(groupId: string, userId: string): Observable<void> {
        return this.repository.removeMember(groupId, userId);
    }
}
