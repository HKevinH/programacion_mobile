import { inject, injectable } from "tsyringe";
import { GroupSummaryDTO } from "application/dto/GroupDTO";
import { GroupRole } from "domain/entities/GroupMember";
import {
  GroupMemberNotFoundError,
  GroupNotFoundError,
  InvalidUserDataError,
  UserNotAuthorized,
} from "domain/errors/DomainErrors";
import { GroupMemberRepository } from "domain/repositories/GroupMemberRepository";
import { GroupRepository } from "domain/repositories/GroupRepository";
import { ReservationReadRepository } from "domain/repositories/ReservationReadRepository";

@injectable()
export class UpdateGroupReservationUseCase {
  constructor(
    @inject("GroupRepository")
    private readonly groupRepository: GroupRepository,
    @inject("GroupMemberRepository")
    private readonly groupMemberRepository: GroupMemberRepository,
    @inject("ReservationReadRepository")
    private readonly reservationRepository: ReservationReadRepository,
  ) {}

  async execute(
    requesterUserId: string,
    groupId: string,
    courtReservationId: string | null,
    expectedCourtId?: string | null,
  ): Promise<GroupSummaryDTO> {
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

    if (courtReservationId) {
      const canUse = await this.reservationRepository.canUseReservation(
        courtReservationId,
        requesterUserId,
        expectedCourtId ?? undefined,
      );
      if (!canUse) {
        throw new InvalidUserDataError("Reservation is not available for this user");
      }
    }

    group.setReservation(courtReservationId);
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
