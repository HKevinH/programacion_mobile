import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { AttendanceStatus, GroupMember } from '../../domain/entities/group.entity';
import { GroupRepository } from '../../domain/repositories/group.repository';

@Injectable()
export class UpdateGroupAttendanceUseCase {
    constructor(private readonly repository: GroupRepository) { }

    execute(groupId: string, attendanceStatus: AttendanceStatus): Observable<GroupMember> {
        return this.repository.updateAttendance(groupId, attendanceStatus);
    }
}
