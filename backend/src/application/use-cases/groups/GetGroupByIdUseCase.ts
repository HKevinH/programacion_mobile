import { inject, injectable } from "tsyringe";
import { GroupDetailDTO } from "application/dto/GroupDTO";
import { GroupMemberNotFoundError, GroupNotFoundError } from "domain/errors/DomainErrors";
import { GroupMemberRepository } from "domain/repositories/GroupMemberRepository";
import { GroupRepository } from "domain/repositories/GroupRepository";

@injectable()
export class GetGroupByIdUseCase {
  constructor(
    @inject("GroupRepository")
    private readonly groupRepository: GroupRepository,
    @inject("GroupMemberRepository")
    private readonly groupMemberRepository: GroupMemberRepository,
  ) {}

  async execute(requesterUserId: string, groupId: string): Promise<GroupDetailDTO> {
    const group = await this.groupRepository.findById(groupId);
    if (!group) {
      throw new GroupNotFoundError(groupId);
    }

    const requesterMembership = await this.groupMemberRepository.findByGroupIdAndUserId(
      groupId,
      requesterUserId,
    );
    if (!requesterMembership) {
      throw new GroupMemberNotFoundError(groupId, requesterUserId);
    }

    const members = await this.groupMemberRepository.findByGroupId(groupId);

    return {
      ...group.toPrimitives(),
      members: members.map((member) => member.toPrimitives()),
    };
  }
}
