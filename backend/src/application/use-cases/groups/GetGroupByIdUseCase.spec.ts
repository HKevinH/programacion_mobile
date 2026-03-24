import 'reflect-metadata';
import { GetGroupByIdUseCase } from './GetGroupByIdUseCase';
import { GroupRepository } from '../../../domain/repositories/GroupRepository';
import { GroupMemberRepository } from '../../../domain/repositories/GroupMemberRepository';
import { Group } from '../../../domain/entities/Group';
import { GroupMember, GroupRole, AttendanceStatus } from '../../../domain/entities/GroupMember';
import { GroupNotFoundError, GroupMemberNotFoundError } from '../../../domain/errors/DomainErrors';

describe('GetGroupByIdUseCase', () => {
    let getGroupByIdUseCase: GetGroupByIdUseCase;
    let mockGroupRepository: jest.Mocked<GroupRepository>;
    let mockGroupMemberRepository: jest.Mocked<GroupMemberRepository>;

    const group = Group.create({
        name: 'Test Group',
        description: 'Desc',
        sportId: 'sport-1',
        eventDateTime: new Date(),
        createdBy: 'user-1'
    });

    const member = GroupMember.create({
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
            findByGroupIdAndUserId: jest.fn().mockResolvedValue(member),
            findByGroupId: jest.fn().mockResolvedValue([member]),
        } as any;

        getGroupByIdUseCase = new GetGroupByIdUseCase(
            mockGroupRepository,
            mockGroupMemberRepository
        );
    });

    it('should retrieve group details successfully', async () => {
        const result = await getGroupByIdUseCase.execute('user-1', group.id);

        expect(mockGroupRepository.findById).toHaveBeenCalledWith(group.id);
        expect(mockGroupMemberRepository.findByGroupIdAndUserId).toHaveBeenCalledWith(group.id, 'user-1');
        expect(mockGroupMemberRepository.findByGroupId).toHaveBeenCalledWith(group.id);

        expect(result.id).toBe(group.id);
        expect(result.members).toHaveLength(1);
        expect(result.members[0].userId).toBe('user-1');
    });

    it('should throw GroupNotFoundError when group does not exist', async () => {
        mockGroupRepository.findById.mockResolvedValue(null);

        await expect(getGroupByIdUseCase.execute('user-1', 'not-found')).rejects.toThrow(GroupNotFoundError);
    });

    it('should throw GroupMemberNotFoundError if requester is not part of the group', async () => {
        mockGroupMemberRepository.findByGroupIdAndUserId.mockResolvedValue(null);

        await expect(getGroupByIdUseCase.execute('user-2', group.id)).rejects.toThrow(GroupMemberNotFoundError);
        expect(mockGroupMemberRepository.findByGroupId).not.toHaveBeenCalled();
    });
});
