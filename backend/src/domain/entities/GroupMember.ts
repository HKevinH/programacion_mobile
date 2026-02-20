import { v4 as uuidv4 } from "uuid";

export enum GroupRole {
  ADMIN = "ADMIN",
  MEMBER = "MEMBER",
}

export enum AttendanceStatus {
  PENDING = "PENDING",
  CONFIRMED = "CONFIRMED",
  DECLINED = "DECLINED",
}

export interface GroupMemberProps {
  id?: string;
  groupId: string;
  userId: string;
  role: GroupRole;
  attendanceStatus?: AttendanceStatus;
  joinedAt?: Date;
  updatedAt?: Date;
}

export class GroupMember {
  private readonly _id: string;
  private readonly _groupId: string;
  private readonly _userId: string;
  private readonly _role: GroupRole;
  private _attendanceStatus: AttendanceStatus;
  private readonly _joinedAt: Date;
  private _updatedAt: Date;

  private constructor(props: {
    id: string;
    groupId: string;
    userId: string;
    role: GroupRole;
    attendanceStatus: AttendanceStatus;
    joinedAt: Date;
    updatedAt: Date;
  }) {
    this._id = props.id;
    this._groupId = props.groupId;
    this._userId = props.userId;
    this._role = props.role;
    this._attendanceStatus = props.attendanceStatus;
    this._joinedAt = props.joinedAt;
    this._updatedAt = props.updatedAt;
  }

  static create(props: GroupMemberProps): GroupMember {
    if (!props.groupId || !props.groupId.trim()) {
      throw new Error("Group ID is required");
    }
    if (!props.userId || !props.userId.trim()) {
      throw new Error("User ID is required");
    }

    const now = new Date();
    return new GroupMember({
      id: props.id ?? uuidv4(),
      groupId: props.groupId.trim(),
      userId: props.userId.trim(),
      role: props.role,
      attendanceStatus: props.attendanceStatus ?? AttendanceStatus.PENDING,
      joinedAt: props.joinedAt ?? now,
      updatedAt: props.updatedAt ?? now,
    });
  }

  get id(): string {
    return this._id;
  }

  get groupId(): string {
    return this._groupId;
  }

  get userId(): string {
    return this._userId;
  }

  get role(): GroupRole {
    return this._role;
  }

  get attendanceStatus(): AttendanceStatus {
    return this._attendanceStatus;
  }

  get joinedAt(): Date {
    return this._joinedAt;
  }

  get updatedAt(): Date {
    return this._updatedAt;
  }

  updateAttendanceStatus(status: AttendanceStatus): void {
    this._attendanceStatus = status;
    this._updatedAt = new Date();
  }

  toPrimitives() {
    return {
      id: this._id,
      groupId: this._groupId,
      userId: this._userId,
      role: this._role,
      attendanceStatus: this._attendanceStatus,
      joinedAt: this._joinedAt,
      updatedAt: this._updatedAt,
    };
  }
}
