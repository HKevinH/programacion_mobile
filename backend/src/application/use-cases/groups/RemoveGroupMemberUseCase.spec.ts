import 'reflect-metadata';
import { RemoveGroupMemberUseCase } from './RemoveGroupMemberUseCase';
import { GroupRepository } from '../../../domain/repositories/GroupRepository';
import { GroupMemberRepository } from '../../../domain/repositories/GroupMemberRepository';
import { Group } from '../../../domain/entities/Group';
import { GroupMember, GroupRole, AttendanceStatus } from '../../../domain/entities/GroupMember';
import {
    GroupNotFoundError,
    GroupMemberNotFoundError,
    UserNotAuthorized,
    InvalidUserDataError
} from '../../../domain/errors/DomainErrors';

describe('RemoveGroupMemberUseCase', () => {
    let removeGroupMemberUseCase: RemoveGroupMemberUseCase;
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

    const adminMembership = GroupMember.create({
        groupId: group.id,
        userId: 'user-1',
        role: GroupRole.ADMIN,
        attendanceStatus: AttendanceStatus.CONFIRMED
    });

    const standardMembership = GroupMember.create({
        groupId: group.id,
        userId: 'user-2',
        role: GroupRole.MEMBER,
        attendanceStatus: AttendanceStatus.PENDING
    });

    beforeEach(() => {
        mockGroupRepository = {
            findById: jest.fn().mockResolvedValue(group),
        } as any;

        mockGroupMemberRepository = {
            findByGroupIdAndUserId: jest.fn(),
            deleteByGroupIdAndUserId: jest.fn().mockResolvedValue(undefined),
        } as any;

        removeGroupMemberUseCase = new RemoveGroupMemberUseCase(
            mockGroupRepository,
            mockGroupMemberRepository
        );
    });

    it('should remove a member successfully', async () => {
        mockGroupMemberRepository.findByGroupIdAndUserId
            .mockResolvedValueOnce(adminMembership) // requester check
            .mockResolvedValueOnce(standardMembership); // target check

        await removeGroupMemberUseCase.execute('user-1', group.id, 'user-2');

        expect(mockGroupMemberRepository.deleteByGroupIdAndUserId).toHaveBeenCalledWith(group.id, 'user-2');
    });

    it('should throw GroupNotFoundError when group does not exist', async () => {
        mockGroupRepository.findById.mockResolvedValue(null);

        await expect(removeGroupMemberUseCase.execute('user-1', 'not-found', 'user-2')).rejects.toThrow(GroupNotFoundError);
    });

    it('should throw UserNotAuthorized when requester is not an admin', async () => {
        mockGroupMemberRepository.findByGroupIdAndUserId.mockResolvedValue(standardMembership); // Not admin

        await expect(removeGroupMemberUseCase.execute('user-2', group.id, 'user-1')).rejects.toThrow(UserNotAuthorized);
    });

    it('should throw GroupMemberNotFoundError target does not exist in group', async () => {
        mockGroupMemberRepository.findByGroupIdAndUserId
            .mockResolvedValueOnce(adminMembership)
            .mockResolvedValueOnce(null);

        await expect(removeGroupMemberUseCase.execute('user-1', group.id, 'user-3')).rejects.toThrow(GroupMemberNotFoundError);
    });

    it('should throw InvalidUserDataError when trying to remove an admin', async () => {
        mockGroupMemberRepository.findByGroupIdAndUserId
            .mockResolvedValueOnce(adminMembership)
            .mockResolvedValueOnce(adminMembership); // Target is admin

        await expect(removeGroupMemberUseCase.execute('user-1', group.id, 'user-1')).rejects.toThrow(InvalidUserDataError);
    });
});
