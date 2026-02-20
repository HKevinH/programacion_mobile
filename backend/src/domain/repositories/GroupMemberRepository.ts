import { GroupMember } from "domain/entities/GroupMember";

export interface GroupMemberRepository {
  save(member: GroupMember): Promise<void>;
  update(member: GroupMember): Promise<void>;
  findByGroupId(groupId: string): Promise<GroupMember[]>;
  findByGroupIdAndUserId(groupId: string, userId: string): Promise<GroupMember | null>;
  findByUserId(userId: string, limit: number, cursor?: string): Promise<GroupMember[]>;
  countByGroupId(groupId: string): Promise<number>;
  deleteByGroupIdAndUserId(groupId: string, userId: string): Promise<void>;
}
