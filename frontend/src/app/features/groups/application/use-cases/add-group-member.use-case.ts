import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { GroupMember } from '../../domain/entities/group.entity';
import { GroupRepository } from '../../domain/repositories/group.repository';

@Injectable()
export class AddGroupMemberUseCase {
    constructor(private readonly repository: GroupRepository) { }

    execute(groupId: string, userId: string): Observable<GroupMember> {
        return this.repository.addMember(groupId, userId);
    }
}
