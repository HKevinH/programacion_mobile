import { AttendanceStatus, GroupRole } from '../../domain/entities/group.entity';

export interface GroupMemberDto {
    readonly id: string;
    readonly groupId: string;
    readonly userId: string;
    readonly role: GroupRole;
    readonly attendanceStatus: AttendanceStatus;
    readonly joinedAt: string;
    readonly updatedAt: string;
}

export interface GroupSummaryDto {
    readonly id: string;
    readonly name: string;
    readonly description: string | null;
    readonly sportId: string;
    readonly eventDateTime: string;
    readonly courtReservationId: string | null;
    readonly createdBy: string;
    readonly createdAt: string;
    readonly updatedAt: string;
    readonly isActive: boolean;
    readonly membersCount: number;
    readonly myRole: GroupRole;
    readonly myAttendanceStatus: AttendanceStatus;
    readonly reservationSummary?: {
        readonly id: string;
        readonly name: string;
        readonly location: string;
        readonly date: string;
        readonly price: number;
    } | null;
}

export interface GroupDetailDto {
    readonly id: string;
    readonly name: string;
    readonly description: string | null;
    readonly sportId: string;
    readonly eventDateTime: string;
    readonly courtReservationId: string | null;
    readonly createdBy: string;
    readonly createdAt: string;
    readonly updatedAt: string;
    readonly isActive: boolean;
    readonly members: GroupMemberDto[];
    readonly reservationSummary?: {
        readonly id: string;
        readonly name: string;
        readonly location: string;
        readonly date: string;
        readonly price: number;
    } | null;
}

export interface MyGroupsResponseDto {
    readonly items: GroupSummaryDto[];
    readonly nextCursor: string | null;
}

export interface ApiResponse<T> {
    readonly success?: boolean;
    readonly message?: string;
    readonly data: T;
}
