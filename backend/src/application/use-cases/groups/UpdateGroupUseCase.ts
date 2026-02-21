import { inject, injectable } from "tsyringe";
import { GroupSummaryDTO, UpdateGroupDTO } from "application/dto/GroupDTO";
import { GroupRole } from "domain/entities/GroupMember";
import {
  GroupMemberNotFoundError,
  GroupNotFoundError,
  InvalidUserDataError,
  UserNotAuthorized,
} from "domain/errors/DomainErrors";
import { GroupMemberRepository } from "domain/repositories/GroupMemberRepository";
import { GroupRepository } from "domain/repositories/GroupRepository";
import { SportsRepository } from "domain/repositories/SportsRepository";

@injectable()
export class UpdateGroupUseCase {
  constructor(
    @inject("GroupRepository")
    private readonly groupRepository: GroupRepository,
    @inject("GroupMemberRepository")
    private readonly groupMemberRepository: GroupMemberRepository,
    @inject("SportsRepository")
    private readonly sportsRepository: SportsRepository,
  ) {}

  async execute(requesterUserId: string, dto: UpdateGroupDTO): Promise<GroupSummaryDTO> {
    const group = await this.groupRepository.findById(dto.id);
    if (!group) {
      throw new GroupNotFoundError(dto.id);
    }

    const requesterMembership = await this.groupMemberRepository.findByGroupIdAndUserId(
      dto.id,
      requesterUserId,
    );
    if (!requesterMembership) {
      throw new GroupMemberNotFoundError(dto.id, requesterUserId);
    }
    if (requesterMembership.role !== GroupRole.ADMIN) {
      throw new UserNotAuthorized(requesterUserId);
    }

    if (dto.sportId) {
      const sport = await this.sportsRepository.findById(dto.sportId);
      if (!sport || !sport.isActive) {
        throw new InvalidUserDataError(`Sport not found or inactive: ${dto.sportId}`);
      }
    }

    if (dto.eventDateTime && dto.eventDateTime.getTime() <= Date.now()) {
      throw new InvalidUserDataError("Event date must be in the future");
    }

    group.updateStructure({
      name: dto.name,
      description: dto.description,
      sportId: dto.sportId,
      eventDateTime: dto.eventDateTime,
    });

    await this.groupRepository.update(group);
    const membersCount = await this.groupMemberRepository.countByGroupId(group.id);

    return {
      ...group.toPrimitives(),
      membersCount,
      myRole: requesterMembership.role,
      myAttendanceStatus: requesterMembership.attendanceStatus,
    };
  }
}
