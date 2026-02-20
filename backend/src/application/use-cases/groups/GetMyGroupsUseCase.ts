import { inject, injectable } from "tsyringe";
import { MyGroupsPaginatedResponseDTO } from "application/dto/GroupDTO";
import { GroupMemberRepository } from "domain/repositories/GroupMemberRepository";
import { GroupRepository } from "domain/repositories/GroupRepository";

@injectable()
export class GetMyGroupsUseCase {
  constructor(
    @inject("GroupRepository")
    private readonly groupRepository: GroupRepository,
    @inject("GroupMemberRepository")
    private readonly groupMemberRepository: GroupMemberRepository,
  ) {}

  async execute(
    requesterUserId: string,
    limit: number = 20,
    cursor?: string,
  ): Promise<MyGroupsPaginatedResponseDTO> {
    const safeLimit = Number.isFinite(limit) && limit > 0 ? Math.min(limit, 30) : 20;
    const memberships = await this.groupMemberRepository.findByUserId(
      requesterUserId,
      safeLimit,
      cursor,
    );

    if (memberships.length === 0) {
      return { items: [], nextCursor: null };
    }

    const groupIds = memberships.map((member) => member.groupId);
    const groups = await this.groupRepository.findByIds(groupIds);
    const groupsById = new Map(groups.map((group) => [group.id, group]));

    const items = await Promise.all(
      memberships
        .map(async (membership) => {
          const group = groupsById.get(membership.groupId);
          if (!group) return null;

          const membersCount = await this.groupMemberRepository.countByGroupId(group.id);
          return {
            ...group.toPrimitives(),
            membersCount,
            myRole: membership.role,
            myAttendanceStatus: membership.attendanceStatus,
          };
        }),
    );

    const validItems = items.filter((item): item is NonNullable<typeof item> => item !== null);
    const nextCursor =
      memberships.length === safeLimit
        ? memberships[memberships.length - 1].updatedAt.toISOString()
        : null;

    return {
      items: validItems,
      nextCursor,
    };
  }
}
