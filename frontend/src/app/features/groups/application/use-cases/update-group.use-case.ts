import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Group } from '../../domain/entities/group.entity';
import { GroupRepository, UpdateGroupParams } from '../../domain/repositories/group.repository';

@Injectable()
export class UpdateGroupUseCase {
    constructor(private readonly repository: GroupRepository) { }

    execute(params: UpdateGroupParams): Observable<Group> {
        return this.repository.update(params);
    }
}
