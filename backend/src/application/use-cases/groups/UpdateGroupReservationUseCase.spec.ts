import 'reflect-metadata';
import { UpdateGroupReservationUseCase } from './UpdateGroupReservationUseCase';
import { GroupRepository } from '../../../domain/repositories/GroupRepository';
import { GroupMemberRepository } from '../../../domain/repositories/GroupMemberRepository';
import { ReservationReadRepository } from '../../../domain/repositories/ReservationReadRepository';
import { Group } from '../../../domain/entities/Group';
import { GroupMember, GroupRole, AttendanceStatus } from '../../../domain/entities/GroupMember';
import { GroupNotFoundError, GroupMemberNotFoundError, UserNotAuthorized, InvalidUserDataError } from '../../../domain/errors/DomainErrors';

describe('UpdateGroupReservationUseCase', () => {
    let updateGroupReservationUseCase: UpdateGroupReservationUseCase;
    let mockGroupRepository: jest.Mocked<GroupRepository>;
    let mockGroupMemberRepository: jest.Mocked<GroupMemberRepository>;
    let mockReservationRepository: jest.Mocked<ReservationReadRepository>;

    const group = Group.create({
        id: 'group-1',
        name: 'Test Group',
        description: 'Desc',
        sportId: 'sport-1',
        eventDateTime: new Date(),
        createdBy: 'user-1'
    });

    const adminMembership = GroupMember.create({
        groupId: group.id,
        userId: 'user-1',
        role: GroupRole.ADMIN,
        attendanceStatus: AttendanceStatus.CONFIRMED
    });

    beforeEach(() => {
        mockGroupRepository = {
            findById: jest.fn().mockResolvedValue(group),
            update: jest.fn().mockResolvedValue(undefined),
        } as any;

        mockGroupMemberRepository = {
            findByGroupIdAndUserId: jest.fn().mockResolvedValue(adminMembership),
            countByGroupId: jest.fn().mockResolvedValue(1),
        } as any;

        mockReservationRepository = {
            canUseReservation: jest.fn().mockResolvedValue(true),
        } as any;

        updateGroupReservationUseCase = new UpdateGroupReservationUseCase(
            mockGroupRepository,
            mockGroupMemberRepository,
            mockReservationRepository
        );
    });

    it('should update group reservation successfully', async () => {
        const result = await updateGroupReservationUseCase.execute('user-1', group.id, 'res-1');

        expect(mockGroupRepository.findById).toHaveBeenCalledWith(group.id);
        expect(mockReservationRepository.canUseReservation).toHaveBeenCalledWith('res-1', 'user-1', undefined);
        expect(mockGroupRepository.update).toHaveBeenCalled();
        expect(result.courtReservationId).toBe('res-1');
    });

    it('should throw GroupNotFoundError when group does not exist', async () => {
        mockGroupRepository.findById.mockResolvedValue(null);

        await expect(updateGroupReservationUseCase.execute('user-1', 'not-found', 'res-1')).rejects.toThrow(GroupNotFoundError);
    });

    it('should throw UserNotAuthorized when requester is not an admin', async () => {
        const memberMembership = GroupMember.create({
            groupId: group.id,
            userId: 'user-1',
            role: GroupRole.MEMBER,
            attendanceStatus: AttendanceStatus.PENDING
        });
        mockGroupMemberRepository.findByGroupIdAndUserId.mockResolvedValue(memberMembership);

        await expect(updateGroupReservationUseCase.execute('user-1', group.id, 'res-1')).rejects.toThrow(UserNotAuthorized);
    });

    it('should throw InvalidUserDataError when reservation cannot be used', async () => {
        mockReservationRepository.canUseReservation.mockResolvedValue(false);

        await expect(updateGroupReservationUseCase.execute('user-1', group.id, 'res-1')).rejects.toThrow(InvalidUserDataError);
        expect(mockGroupRepository.update).not.toHaveBeenCalled();
    });
});
