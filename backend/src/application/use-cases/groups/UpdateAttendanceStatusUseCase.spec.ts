import 'reflect-metadata';
import { UpdateAttendanceStatusUseCase } from './UpdateAttendanceStatusUseCase';
import { GroupRepository } from '../../../domain/repositories/GroupRepository';
import { GroupMemberRepository } from '../../../domain/repositories/GroupMemberRepository';
import { Group } from '../../../domain/entities/Group';
import { GroupMember, GroupRole, AttendanceStatus } from '../../../domain/entities/GroupMember';
import { GroupNotFoundError, GroupMemberNotFoundError } from '../../../domain/errors/DomainErrors';

describe('UpdateAttendanceStatusUseCase', () => {
    let updateAttendanceStatusUseCase: UpdateAttendanceStatusUseCase;
    let mockGroupRepository: jest.Mocked<GroupRepository>;
    let mockGroupMemberRepository: jest.Mocked<GroupMemberRepository>;

    const group = Group.create({
        id: 'group-1',
        name: 'Test Group',
        description: 'Desc',
        sportId: 'sport-1',
        eventDateTime: new Date(),
        createdBy: 'user-1'
    });

    const membership = GroupMember.create({
        groupId: group.id,
        userId: 'user-1',
        role: GroupRole.MEMBER,
        attendanceStatus: AttendanceStatus.PENDING
    });

    beforeEach(() => {
        mockGroupRepository = {
            findById: jest.fn().mockResolvedValue(group),
        } as any;

        mockGroupMemberRepository = {
            findByGroupIdAndUserId: jest.fn().mockResolvedValue(membership),
            update: jest.fn().mockResolvedValue(undefined),
        } as any;

        updateAttendanceStatusUseCase = new UpdateAttendanceStatusUseCase(
            mockGroupRepository,
            mockGroupMemberRepository
        );
    });

    it('should update attendance status successfully', async () => {
        const result = await updateAttendanceStatusUseCase.execute('user-1', group.id, AttendanceStatus.CONFIRMED);

        expect(mockGroupRepository.findById).toHaveBeenCalledWith(group.id);
        expect(mockGroupMemberRepository.findByGroupIdAndUserId).toHaveBeenCalledWith(group.id, 'user-1');
        expect(mockGroupMemberRepository.update).toHaveBeenCalled();
        expect(result.attendanceStatus).toBe(AttendanceStatus.CONFIRMED);
    });

    it('should throw GroupNotFoundError when group does not exist', async () => {
        mockGroupRepository.findById.mockResolvedValue(null);

        await expect(updateAttendanceStatusUseCase.execute('user-1', 'not-found', AttendanceStatus.CONFIRMED)).rejects.toThrow(GroupNotFoundError);
        expect(mockGroupMemberRepository.update).not.toHaveBeenCalled();
    });

    it('should throw GroupMemberNotFoundError when user is not in the group', async () => {
        mockGroupMemberRepository.findByGroupIdAndUserId.mockResolvedValue(null);

        await expect(updateAttendanceStatusUseCase.execute('user-2', group.id, AttendanceStatus.CONFIRMED)).rejects.toThrow(GroupMemberNotFoundError);
        expect(mockGroupMemberRepository.update).not.toHaveBeenCalled();
    });
});
