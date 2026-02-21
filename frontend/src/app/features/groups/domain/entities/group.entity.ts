export type GroupRole = 'ADMIN' | 'MEMBER';
export type AttendanceStatus = 'PENDING' | 'CONFIRMED' | 'DECLINED';

export interface GroupMember {
    readonly id: string;
    readonly groupId: string;
    readonly userId: string;
    readonly role: GroupRole;
    readonly attendanceStatus: AttendanceStatus;
    readonly joinedAt: Date;
    readonly updatedAt: Date;
}

export interface GroupReservationSummary {
    readonly id: string;
    readonly name: string;
    readonly location: string;
    readonly date: Date;
    readonly price: number;
}

export interface Group {
    readonly id: string;
    readonly name: string;
    readonly description: string | null;
    readonly sportId: string;
    readonly eventDateTime: Date;
    readonly courtReservationId: string | null;
    readonly reservationSummary: GroupReservationSummary | null;
    readonly createdBy: string;
    readonly isActive: boolean;
    readonly createdAt: Date;
    readonly updatedAt: Date;
    readonly membersCount: number;
    readonly myRole: GroupRole;
    readonly myAttendanceStatus: AttendanceStatus;
}

export interface GroupDetail extends Omit<Group, 'membersCount' | 'myRole' | 'myAttendanceStatus'> {
    readonly members: GroupMember[];
}

export function createGroup(data: Partial<Group> & Pick<Group, 'id' | 'name' | 'sportId' | 'eventDateTime' | 'createdBy'>): Group {
    return {
        id: data.id,
        name: data.name,
        description: data.description ?? null,
        sportId: data.sportId,
        eventDateTime: data.eventDateTime ? new Date(data.eventDateTime) : new Date(),
        courtReservationId: data.courtReservationId ?? null,
        reservationSummary: data.reservationSummary ?? null,
        createdBy: data.createdBy,
        isActive: data.isActive ?? true,
        createdAt: data.createdAt ? new Date(data.createdAt) : new Date(),
        updatedAt: data.updatedAt ? new Date(data.updatedAt) : new Date(),
        membersCount: data.membersCount ?? 0,
        myRole: data.myRole ?? 'MEMBER',
        myAttendanceStatus: data.myAttendanceStatus ?? 'PENDING',
    };
}

export function createGroupMember(data: Partial<GroupMember> & Pick<GroupMember, 'id' | 'groupId' | 'userId' | 'role'>): GroupMember {
    return {
        id: data.id,
        groupId: data.groupId,
        userId: data.userId,
        role: data.role,
        attendanceStatus: data.attendanceStatus ?? 'PENDING',
        joinedAt: data.joinedAt ? new Date(data.joinedAt) : new Date(),
        updatedAt: data.updatedAt ? new Date(data.updatedAt) : new Date(),
    };
}

export function createGroupDetail(
    data: Partial<GroupDetail> &
    Pick<GroupDetail, 'id' | 'name' | 'sportId' | 'eventDateTime' | 'createdBy' | 'members'>,
): GroupDetail {
    return {
        id: data.id,
        name: data.name,
        description: data.description ?? null,
        sportId: data.sportId,
        eventDateTime: data.eventDateTime ? new Date(data.eventDateTime) : new Date(),
        courtReservationId: data.courtReservationId ?? null,
        reservationSummary: data.reservationSummary ?? null,
        createdBy: data.createdBy,
        isActive: data.isActive ?? true,
        createdAt: data.createdAt ? new Date(data.createdAt) : new Date(),
        updatedAt: data.updatedAt ? new Date(data.updatedAt) : new Date(),
        members: data.members ?? [],
    };
}
