import { v4 as uuidv4 } from "uuid";

export interface CommunityMemberProps {
  id?: string;
  communityId: string;
  userId: string;
  role: "admin" | "member";
  status: "pending" | "approved";
  joinedAt?: Date;
  updatedAt?: Date;
}

export class CommunityMember {
  private readonly _id: string;
  private readonly _communityId: string;
  private readonly _userId: string;
  private _role: "admin" | "member";
  private _status: "pending" | "approved";
  private readonly _joinedAt: Date;
  private _updatedAt: Date;

  private constructor(props: {
    id: string;
    communityId: string;
    userId: string;
    role: "admin" | "member";
    status: "pending" | "approved";
    joinedAt: Date;
    updatedAt: Date;
  }) {
    this._id = props.id;
    this._communityId = props.communityId;
    this._userId = props.userId;
    this._role = props.role;
    this._status = props.status;
    this._joinedAt = props.joinedAt;
    this._updatedAt = props.updatedAt;
  }

  static create(props: CommunityMemberProps): CommunityMember {
    if (!props.communityId || props.communityId.trim().length === 0) {
      throw new Error("Community ID is required");
    }
    if (!props.userId || props.userId.trim().length === 0) {
      throw new Error("User ID is required");
    }

    const now = new Date();
    return new CommunityMember({
      id: props.id ?? uuidv4(),
      communityId: props.communityId.trim(),
      userId: props.userId.trim(),
      role: props.role,
      status: props.status,
      joinedAt: props.joinedAt ?? now,
      updatedAt: props.updatedAt ?? now,
    });
  }

  get id(): string {
    return this._id;
  }

  get communityId(): string {
    return this._communityId;
  }

  get userId(): string {
    return this._userId;
  }

  get role(): "admin" | "member" {
    return this._role;
  }

  get status(): "pending" | "approved" {
    return this._status;
  }

  get joinedAt(): Date {
    return this._joinedAt;
  }

  get updatedAt(): Date {
    return this._updatedAt;
  }

  approve(): void {
    if (this._status === "approved") {
      throw new Error("Member is already approved");
    }
    this._status = "approved";
    this._updatedAt = new Date();
  }

  makeAdmin(): void {
    this._role = "admin";
    this._updatedAt = new Date();
  }

  toPrimitives() {
    return {
      id: this._id,
      communityId: this._communityId,
      userId: this._userId,
      role: this._role,
      status: this._status,
      joinedAt: this._joinedAt,
      updatedAt: this._updatedAt,
    };
  }
}
