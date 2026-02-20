import { GroupDetailDto, GroupMemberDto, GroupSummaryDto } from '../../application/dtos/group.dto';
import { Group, GroupDetail, GroupMember, createGroup, createGroupDetail, createGroupMember } from '../../domain/entities/group.entity';

export class GroupMapper {
    static toDomainGroup(dto: GroupSummaryDto): Group {
        return createGroup({
            id: dto.id,
            name: dto.name,
            description: dto.description,
            sportId: dto.sportId,
            eventDateTime: new Date(dto.eventDateTime),
            courtReservationId: dto.courtReservationId,
            reservationSummary: dto.reservationSummary
                ? {
                    id: dto.reservationSummary.id,
                    name: dto.reservationSummary.name,
                    location: dto.reservationSummary.location,
                    date: new Date(dto.reservationSummary.date),
                    price: dto.reservationSummary.price,
                }
                : null,
            createdBy: dto.createdBy,
            isActive: dto.isActive,
            createdAt: new Date(dto.createdAt),
            updatedAt: new Date(dto.updatedAt),
            membersCount: dto.membersCount,
            myRole: dto.myRole,
            myAttendanceStatus: dto.myAttendanceStatus,
        });
    }

    static toDomainGroupMember(dto: GroupMemberDto): GroupMember {
        return createGroupMember({
            id: dto.id,
            groupId: dto.groupId,
            userId: dto.userId,
            role: dto.role,
            attendanceStatus: dto.attendanceStatus,
            joinedAt: new Date(dto.joinedAt),
            updatedAt: new Date(dto.updatedAt),
        });
    }

    static toDomainGroupDetail(dto: GroupDetailDto): GroupDetail {
        return createGroupDetail({
            id: dto.id,
            name: dto.name,
            description: dto.description,
            sportId: dto.sportId,
            eventDateTime: new Date(dto.eventDateTime),
            courtReservationId: dto.courtReservationId,
            reservationSummary: dto.reservationSummary
                ? {
                    id: dto.reservationSummary.id,
                    name: dto.reservationSummary.name,
                    location: dto.reservationSummary.location,
                    date: new Date(dto.reservationSummary.date),
                    price: dto.reservationSummary.price,
                }
                : null,
            createdBy: dto.createdBy,
            isActive: dto.isActive,
            createdAt: new Date(dto.createdAt),
            updatedAt: new Date(dto.updatedAt),
            members: dto.members.map((member) => this.toDomainGroupMember(member)),
        });
    }
}
