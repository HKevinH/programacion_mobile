import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { GroupDetail } from '../../domain/entities/group.entity';
import { GroupRepository } from '../../domain/repositories/group.repository';

@Injectable()
export class GetGroupByIdUseCase {
    constructor(private readonly repository: GroupRepository) { }

    execute(groupId: string): Observable<GroupDetail> {
        return this.repository.getById(groupId);
    }
}
