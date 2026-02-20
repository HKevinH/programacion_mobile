import { Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { ApiService } from '../../../../core/services/api.service';
import { ApiResponse, GroupDetailDto, GroupMemberDto, GroupSummaryDto, MyGroupsResponseDto } from '../../application/dtos/group.dto';
import { AttendanceStatus, Group, GroupDetail, GroupMember } from '../../domain/entities/group.entity';
import { CreateGroupParams, GroupRepository, UpdateGroupParams } from '../../domain/repositories/group.repository';
import { GroupMapper } from '../mappers/group.mapper';

@Injectable()
export class HttpGroupRepository extends GroupRepository {
    create(params: CreateGroupParams): Observable<Group> {
        return this.api
            .post<ApiResponse<GroupSummaryDto>>('/groups', params)
            .pipe(map((res) => GroupMapper.toDomainGroup(res.data)));
    }

    constructor(private readonly api: ApiService) {
        super();
    }

    getMyGroups(limit: number = 30): Observable<Group[]> {
        return this.api
            .get<ApiResponse<MyGroupsResponseDto>>(`/groups/me?limit=${limit}`)
            .pipe(map((res) => res.data.items.map((item) => GroupMapper.toDomainGroup(item))));
    }

    getById(groupId: string): Observable<GroupDetail> {
        return this.api
            .get<ApiResponse<GroupDetailDto>>(`/groups/${groupId}`)
            .pipe(map((res) => GroupMapper.toDomainGroupDetail(res.data)));
    }

    update(params: UpdateGroupParams): Observable<Group> {
        return this.api
            .patch<ApiResponse<GroupSummaryDto>>(`/groups/${params.id}`, {
                name: params.name,
                description: params.description,
                sportId: params.sportId,
                eventDateTime: params.eventDateTime,
            })
            .pipe(map((res) => GroupMapper.toDomainGroup(res.data)));
    }

    addMember(groupId: string, userId: string): Observable<GroupMember> {
        return this.api
            .post<ApiResponse<GroupMemberDto>>(`/groups/${groupId}/members`, { userId })
            .pipe(map((res) => GroupMapper.toDomainGroupMember(res.data)));
    }

    removeMember(groupId: string, userId: string): Observable<void> {
        return this.api
            .delete<ApiResponse<unknown>>(`/groups/${groupId}/members/${userId}`)
            .pipe(map(() => void 0));
    }

    updateReservation(
        groupId: string,
        courtReservationId: string | null,
        courtId?: string | null,
    ): Observable<Group> {
        return this.api
            .patch<ApiResponse<GroupSummaryDto>>(`/groups/${groupId}/reservation`, { courtReservationId, courtId: courtId ?? null })
            .pipe(map((res) => GroupMapper.toDomainGroup(res.data)));
    }

    updateAttendance(groupId: string, attendanceStatus: AttendanceStatus): Observable<GroupMember> {
        return this.api
            .patch<ApiResponse<GroupMemberDto>>(`/groups/${groupId}/attendance`, { attendanceStatus })
            .pipe(map((res) => GroupMapper.toDomainGroupMember(res.data)));
    }
}
