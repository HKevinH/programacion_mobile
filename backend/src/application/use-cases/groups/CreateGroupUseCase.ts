import { inject, injectable } from "tsyringe";
import { CreateGroupDTO, GroupSummaryDTO } from "application/dto/GroupDTO";
import { Group } from "domain/entities/Group";
import { AttendanceStatus, GroupMember, GroupRole } from "domain/entities/GroupMember";
import { InvalidUserDataError, UserNotFoundError } from "domain/errors/DomainErrors";
import { GroupMemberRepository } from "domain/repositories/GroupMemberRepository";
import { GroupRepository } from "domain/repositories/GroupRepository";
import { ReservationReadRepository } from "domain/repositories/ReservationReadRepository";
import { SportsRepository } from "domain/repositories/SportsRepository";
import { UserRepository } from "domain/repositories/UserRepository";
import { Logger } from "shared/logger/Logger";

@injectable()
export class CreateGroupUseCase {
  constructor(
    @inject("GroupRepository")
    private readonly groupRepository: GroupRepository,
    @inject("GroupMemberRepository")
    private readonly groupMemberRepository: GroupMemberRepository,
    @inject("SportsRepository")
    private readonly sportsRepository: SportsRepository,
    @inject("ReservationReadRepository")
    private readonly reservationRepository: ReservationReadRepository,
    @inject("UserRepository")
    private readonly userRepository: UserRepository,
    @inject("Logger")
    private readonly logger: Logger,
  ) {}

  async execute(requesterUserId: string, dto: CreateGroupDTO): Promise<GroupSummaryDTO> {
    const requester = await this.userRepository.findById(requesterUserId);
    if (!requester) {
      throw new UserNotFoundError(requesterUserId);
    }

    const sport = await this.sportsRepository.findById(dto.sportId);
    if (!sport || !sport.isActive) {
      throw new InvalidUserDataError(`Sport not found or inactive: ${dto.sportId}`);
    }

    if (dto.courtReservationId) {
      const canUse = await this.reservationRepository.canUseReservation(
        dto.courtReservationId,
        requesterUserId,
      );
      if (!canUse) {
        throw new InvalidUserDataError("Reservation is not available for this user");
      }
    }

    const group = Group.create({
      name: dto.name,
      description: dto.description,
      sportId: dto.sportId,
      eventDateTime: dto.eventDateTime,
      courtReservationId: dto.courtReservationId,
      createdBy: requesterUserId,
    });

    const adminMember = GroupMember.create({
      groupId: group.id,
      userId: requesterUserId,
      role: GroupRole.ADMIN,
      attendanceStatus: AttendanceStatus.PENDING,
    });

    await this.groupRepository.save(group);
    await this.groupMemberRepository.save(adminMember);

    this.logger.info(`[CreateGroup] Created group ${group.id} by user ${requesterUserId}`);

    return {
      ...group.toPrimitives(),
      membersCount: 1,
      myRole: GroupRole.ADMIN,
      myAttendanceStatus: AttendanceStatus.PENDING,
    };
  }
}
