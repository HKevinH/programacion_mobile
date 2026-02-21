import { Observable } from 'rxjs';
import { AttendanceStatus, Group, GroupDetail, GroupMember } from '../entities/group.entity';

export interface CreateGroupParams {
    readonly name: string;
    readonly description?: string;
    readonly sportId: string;
    readonly eventDateTime: string;
    readonly courtReservationId?: string | null;
}

export interface UpdateGroupParams {
    readonly id: string;
    readonly name?: string;
    readonly description?: string | null;
    readonly sportId?: string;
    readonly eventDateTime?: string;
}

export abstract class GroupRepository {
    abstract create(params: CreateGroupParams): Observable<Group>;
    abstract getMyGroups(limit?: number): Observable<Group[]>;
    abstract getById(groupId: string): Observable<GroupDetail>;
    abstract update(params: UpdateGroupParams): Observable<Group>;
    abstract addMember(groupId: string, userId: string): Observable<GroupMember>;
    abstract removeMember(groupId: string, userId: string): Observable<void>;
    abstract updateReservation(
        groupId: string,
        courtReservationId: string | null,
        courtId?: string | null,
    ): Observable<Group>;
    abstract updateAttendance(groupId: string, attendanceStatus: AttendanceStatus): Observable<GroupMember>;
}
