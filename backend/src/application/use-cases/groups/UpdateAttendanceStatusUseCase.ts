import { inject, injectable } from "tsyringe";
import { AttendanceStatus } from "domain/entities/GroupMember";
import { GroupMemberNotFoundError, GroupNotFoundError } from "domain/errors/DomainErrors";
import { GroupMemberRepository } from "domain/repositories/GroupMemberRepository";
import { GroupRepository } from "domain/repositories/GroupRepository";

@injectable()
export class UpdateAttendanceStatusUseCase {
  constructor(
    @inject("GroupRepository")
    private readonly groupRepository: GroupRepository,
    @inject("GroupMemberRepository")
    private readonly groupMemberRepository: GroupMemberRepository,
  ) {}

  async execute(
    requesterUserId: string,
    groupId: string,
    attendanceStatus: AttendanceStatus,
  ) {
    const group = await this.groupRepository.findById(groupId);
    if (!group) {
      throw new GroupNotFoundError(groupId);
    }

    const member = await this.groupMemberRepository.findByGroupIdAndUserId(
      groupId,
      requesterUserId,
    );
    if (!member) {
      throw new GroupMemberNotFoundError(groupId, requesterUserId);
    }

    member.updateAttendanceStatus(attendanceStatus);
    await this.groupMemberRepository.update(member);
    return member.toPrimitives();
  }
}
