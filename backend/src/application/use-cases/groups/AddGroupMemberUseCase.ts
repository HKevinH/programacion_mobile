import { inject, injectable } from "tsyringe";
import { GroupMemberResponseDTO } from "application/dto/GroupDTO";
import { AttendanceStatus, GroupMember, GroupRole } from "domain/entities/GroupMember";
import {
  GroupMemberAlreadyExistsError,
  GroupMemberNotFoundError,
  GroupNotFoundError,
  UserNotAuthorized,
  UserNotFoundError,
} from "domain/errors/DomainErrors";
import { GroupMemberRepository } from "domain/repositories/GroupMemberRepository";
import { GroupRepository } from "domain/repositories/GroupRepository";
import { UserRepository } from "domain/repositories/UserRepository";

@injectable()
export class AddGroupMemberUseCase {
  constructor(
    @inject("GroupRepository")
    private readonly groupRepository: GroupRepository,
    @inject("GroupMemberRepository")
    private readonly groupMemberRepository: GroupMemberRepository,
    @inject("UserRepository")
    private readonly userRepository: UserRepository,
  ) {}

  async execute(
    requesterUserId: string,
    groupId: string,
    targetUserId: string,
  ): Promise<GroupMemberResponseDTO> {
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

    const targetUser = await this.userRepository.findById(targetUserId);
    if (!targetUser) {
      throw new UserNotFoundError(targetUserId);
    }

    const existing = await this.groupMemberRepository.findByGroupIdAndUserId(groupId, targetUserId);
    if (existing) {
      throw new GroupMemberAlreadyExistsError(groupId, targetUserId);
    }

    const member = GroupMember.create({
      groupId,
      userId: targetUserId,
      role: GroupRole.MEMBER,
      attendanceStatus: AttendanceStatus.PENDING,
    });

    await this.groupMemberRepository.save(member);
    return member.toPrimitives();
  }
}
