import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Group } from '../../domain/entities/group.entity';
import { CreateGroupParams, GroupRepository } from '../../domain/repositories/group.repository';

@Injectable()
export class CreateGroupUseCase {
    constructor(private readonly repository: GroupRepository) { }

    execute(params: CreateGroupParams): Observable<Group> {
        return this.repository.create(params);
    }
}
