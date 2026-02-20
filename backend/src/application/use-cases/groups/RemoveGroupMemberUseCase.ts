import { inject, injectable } from "tsyringe";
import { GroupRole } from "domain/entities/GroupMember";
import {
  GroupMemberNotFoundError,
  GroupNotFoundError,
  InvalidUserDataError,
  UserNotAuthorized,
} from "domain/errors/DomainErrors";
import { GroupMemberRepository } from "domain/repositories/GroupMemberRepository";
import { GroupRepository } from "domain/repositories/GroupRepository";

@injectable()
export class RemoveGroupMemberUseCase {
  constructor(
    @inject("GroupRepository")
    private readonly groupRepository: GroupRepository,
    @inject("GroupMemberRepository")
    private readonly groupMemberRepository: GroupMemberRepository,
  ) {}

  async execute(requesterUserId: string, groupId: string, targetUserId: string): Promise<void> {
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
    if (requesterMembership.role !== GroupRole.ADMIN) {
      throw new UserNotAuthorized(requesterUserId);
    }

    const targetMembership = await this.groupMemberRepository.findByGroupIdAndUserId(
      groupId,
      targetUserId,
    );
    if (!targetMembership) {
      throw new GroupMemberNotFoundError(groupId, targetUserId);
    }

    if (targetMembership.role === GroupRole.ADMIN) {
      throw new InvalidUserDataError("Cannot remove the group admin");
    }

    await this.groupMemberRepository.deleteByGroupIdAndUserId(groupId, targetUserId);
  }
}
