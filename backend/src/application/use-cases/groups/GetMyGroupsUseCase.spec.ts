import 'reflect-metadata';
import { GetMyGroupsUseCase } from './GetMyGroupsUseCase';
import { GroupRepository } from '../../../domain/repositories/GroupRepository';
import { GroupMemberRepository } from '../../../domain/repositories/GroupMemberRepository';
import { Group } from '../../../domain/entities/Group';
import { GroupMember, GroupRole, AttendanceStatus } from '../../../domain/entities/GroupMember';

describe('GetMyGroupsUseCase', () => {
    let getMyGroupsUseCase: GetMyGroupsUseCase;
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
        role: GroupRole.ADMIN,
        attendanceStatus: AttendanceStatus.CONFIRMED
    });

    beforeEach(() => {
        mockGroupRepository = {
            findByIds: jest.fn().mockResolvedValue([group]),
        } as any;

        mockGroupMemberRepository = {
            findByUserId: jest.fn().mockResolvedValue([membership]),
            countByGroupId: jest.fn().mockResolvedValue(5),
            findByGroupIdAndUserId: jest.fn(),
            findByGroupId: jest.fn(),
            save: jest.fn(),
        } as any;

        getMyGroupsUseCase = new GetMyGroupsUseCase(
            mockGroupRepository,
            mockGroupMemberRepository
        );
    });

    it('should retrieve groups successfully', async () => {
        const result = await getMyGroupsUseCase.execute('user-1');

        expect(mockGroupMemberRepository.findByUserId).toHaveBeenCalledWith('user-1', 20, undefined);
        expect(mockGroupRepository.findByIds).toHaveBeenCalledWith([group.id]);
        expect(mockGroupMemberRepository.countByGroupId).toHaveBeenCalledWith(group.id);

        expect(result.items).toHaveLength(1);
        expect(result.items[0].name).toBe('Test Group');
        expect(result.items[0].membersCount).toBe(5);
        expect(result.items[0].myRole).toBe(GroupRole.ADMIN);
    });

    it('should return empty if user has no groups', async () => {
        mockGroupMemberRepository.findByUserId.mockResolvedValue([]);

        const result = await getMyGroupsUseCase.execute('user-1');

        expect(result.items).toHaveLength(0);
        expect(result.nextCursor).toBeNull();
    });
});
