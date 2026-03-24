import 'reflect-metadata';
import { AddGroupMemberUseCase } from './AddGroupMemberUseCase';
import { GroupRepository } from '../../../domain/repositories/GroupRepository';
import { GroupMemberRepository } from '../../../domain/repositories/GroupMemberRepository';
import { UserRepository } from '../../../domain/repositories/UserRepository';
import { Group } from '../../../domain/entities/Group';
import { GroupMember, GroupRole, AttendanceStatus } from '../../../domain/entities/GroupMember';
import { User, UserRole } from '../../../domain/entities/User';
import {
    GroupMemberAlreadyExistsError,
    GroupNotFoundError,
    UserNotAuthorized,
    UserNotFoundError,
    GroupMemberNotFoundError
} from '../../../domain/errors/DomainErrors';

describe('AddGroupMemberUseCase', () => {
    let addGroupMemberUseCase: AddGroupMemberUseCase;
    let mockGroupRepository: jest.Mocked<GroupRepository>;
    let mockGroupMemberRepository: jest.Mocked<GroupMemberRepository>;
    let mockUserRepository: jest.Mocked<UserRepository>;

    const group = Group.create({
        name: 'Test Group',
        description: 'Desc',
        sportId: 'sport-1',
        eventDateTime: new Date(),
        createdBy: 'user-1'
    });

    const targetUser = User.create({
        id: 'user-2',
        firstName: 'Jane',
        lastName: 'Doe',
        email: 'jane@example.com',
        birthDate: new Date('1990-01-01'),
        isOnline: false,
        role: UserRole.ATHLETE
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
        } as any;

        mockGroupMemberRepository = {
            findByGroupIdAndUserId: jest.fn(),
            save: jest.fn().mockResolvedValue(undefined),
        } as any;

        mockUserRepository = {
            findById: jest.fn().mockResolvedValue(targetUser),
        } as any;

        addGroupMemberUseCase = new AddGroupMemberUseCase(
            mockGroupRepository,
            mockGroupMemberRepository,
            mockUserRepository
        );
    });

    it('should add a new member successfully', async () => {
        // Setup mock so that user-1 is admin, user-2 does not exist in group yet.
        mockGroupMemberRepository.findByGroupIdAndUserId
            .mockResolvedValueOnce(adminMembership) // for requester
            .mockResolvedValueOnce(null); // for target

        const result = await addGroupMemberUseCase.execute('user-1', group.id, 'user-2');

        expect(mockGroupRepository.findById).toHaveBeenCalledWith(group.id);
        expect(mockUserRepository.findById).toHaveBeenCalledWith('user-2');
        expect(mockGroupMemberRepository.save).toHaveBeenCalled();
        expect(result.userId).toBe('user-2');
        expect(result.role).toBe(GroupRole.MEMBER);
    });

    it('should throw GroupNotFoundError when group does not exist', async () => {
        mockGroupRepository.findById.mockResolvedValue(null);

        await expect(addGroupMemberUseCase.execute('user-1', 'not-found', 'user-2')).rejects.toThrow(GroupNotFoundError);
    });

    it('should throw GroupMemberNotFoundError for requester user when not in group', async () => {
        mockGroupMemberRepository.findByGroupIdAndUserId.mockResolvedValue(null);

        await expect(addGroupMemberUseCase.execute('user-1', group.id, 'user-2')).rejects.toThrow(GroupMemberNotFoundError);
    });

    it('should throw UserNotAuthorized when requester is not an admin', async () => {
        const memberMembership = GroupMember.create({
            groupId: group.id,
            userId: 'user-1',
            role: GroupRole.MEMBER,
            attendanceStatus: AttendanceStatus.PENDING
        });
        mockGroupMemberRepository.findByGroupIdAndUserId.mockResolvedValue(memberMembership);

        await expect(addGroupMemberUseCase.execute('user-1', group.id, 'user-2')).rejects.toThrow(UserNotAuthorized);
    });

    it('should throw UserNotFoundError when target union does not exist', async () => {
        mockGroupMemberRepository.findByGroupIdAndUserId.mockResolvedValueOnce(adminMembership);
        mockUserRepository.findById.mockResolvedValue(null);

        await expect(addGroupMemberUseCase.execute('user-1', group.id, 'not-found')).rejects.toThrow(UserNotFoundError);
    });

    it('should throw GroupMemberAlreadyExistsError when target is already a member', async () => {
        mockGroupMemberRepository.findByGroupIdAndUserId
            .mockResolvedValueOnce(adminMembership)
            .mockResolvedValueOnce({} as any); // target user exists

        await expect(addGroupMemberUseCase.execute('user-1', group.id, 'user-2')).rejects.toThrow(GroupMemberAlreadyExistsError);
    });
});
