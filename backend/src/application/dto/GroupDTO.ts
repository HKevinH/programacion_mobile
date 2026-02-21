import { AttendanceStatus, GroupRole } from "domain/entities/GroupMember";

export interface CreateGroupDTO {
  name: string;
  description?: string;
  sportId: string;
  eventDateTime: Date;
  courtReservationId?: string;
}

export interface UpdateGroupDTO {
  id: string;
  name?: string;
  description?: string | null;
  sportId?: string;
  eventDateTime?: Date;
}

export interface GroupResponseDTO {
  id: string;
  name: string;
  description: string | null;
  sportId: string;
  eventDateTime: Date;
  courtReservationId: string | null;
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
  isActive: boolean;
}

export interface GroupMemberResponseDTO {
  id: string;
  groupId: string;
  userId: string;
  role: GroupRole;
  attendanceStatus: AttendanceStatus;
  joinedAt: Date;
  updatedAt: Date;
}

export interface GroupSummaryDTO extends GroupResponseDTO {
  membersCount: number;
  myRole: GroupRole;
  myAttendanceStatus: AttendanceStatus;
}

export interface GroupDetailDTO extends GroupResponseDTO {
  members: GroupMemberResponseDTO[];
}

export interface MyGroupsPaginatedResponseDTO {
  items: GroupSummaryDTO[];
  nextCursor: string | null;
}
