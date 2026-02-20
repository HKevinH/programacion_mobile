import { GroupMember } from "domain/entities/GroupMember";
import { GroupMemberRepository } from "domain/repositories/GroupMemberRepository";

export class InMemoryGroupMemberRepository implements GroupMemberRepository {
  private readonly members = new Map<string, GroupMember>();

  async save(member: GroupMember): Promise<void> {
    this.members.set(member.id, member);
  }

  async update(member: GroupMember): Promise<void> {
    this.members.set(member.id, member);
  }

  async findByGroupId(groupId: string): Promise<GroupMember[]> {
    return Array.from(this.members.values()).filter((member) => member.groupId === groupId);
  }

  async findByGroupIdAndUserId(groupId: string, userId: string): Promise<GroupMember | null> {
    return (
      Array.from(this.members.values()).find(
        (member) => member.groupId === groupId && member.userId === userId,
      ) ?? null
    );
  }

  async findByUserId(userId: string, limit: number, cursor?: string): Promise<GroupMember[]> {
    const cursorDate = cursor ? new Date(cursor) : null;
    const all = Array.from(this.members.values())
      .filter((member) => member.userId === userId)
      .filter((member) =>
        cursorDate && !Number.isNaN(cursorDate.getTime())
          ? member.updatedAt.getTime() < cursorDate.getTime()
          : true,
      )
      .sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime());
    return all.slice(0, limit);
  }

  async countByGroupId(groupId: string): Promise<number> {
    return Array.from(this.members.values()).filter((member) => member.groupId === groupId).length;
  }

  async deleteByGroupIdAndUserId(groupId: string, userId: string): Promise<void> {
    for (const [id, member] of this.members.entries()) {
      if (member.groupId === groupId && member.userId === userId) {
        this.members.delete(id);
      }
    }
  }
}
