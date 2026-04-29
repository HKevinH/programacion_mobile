import 'reflect-metadata';
import { UpdateGroupUseCase } from './UpdateGroupUseCase';
import { GroupRepository } from '../../../domain/repositories/GroupRepository';
import { GroupMemberRepository } from '../../../domain/repositories/GroupMemberRepository';
import { SportsRepository } from '../../../domain/repositories/SportsRepository';
import { Group } from '../../../domain/entities/Group';
import { GroupMember, GroupRole, AttendanceStatus } from '../../../domain/entities/GroupMember';
import { GroupNotFoundError, GroupMemberNotFoundError, UserNotAuthorized, InvalidUserDataError } from '../../../domain/errors/DomainErrors';
import { UpdateGroupDTO } from '../../dto/GroupDTO';

describe('UpdateGroupUseCase', () => {
    let updateGroupUseCase: UpdateGroupUseCase;
    let mockGroupRepository: jest.Mocked<GroupRepository>;
    let mockGroupMemberRepository: jest.Mocked<GroupMemberRepository>;
    let mockSportsRepository: jest.Mocked<SportsRepository>;

    const group = Group.create({
        id: 'group-1',
        name: 'Test Group',
        description: 'Desc',
        sportId: 'sport-1',
        eventDateTime: new Date(Date.now() + 10000), // future date
        createdBy: 'user-1'
    });

    const adminMembership = GroupMember.create({
        groupId: group.id,
        userId: 'user-1',
        role: GroupRole.ADMIN,
        attendanceStatus: AttendanceStatus.CONFIRMED
    });

    const dto: UpdateGroupDTO = {
        id: group.id,
        name: 'Updated Name',
        description: 'Updated Desc',
        sportId: 'sport-1'
    };

    beforeEach(() => {
        mockGroupRepository = {
            findById: jest.fn().mockResolvedValue(group),
            update: jest.fn().mockResolvedValue(undefined),
        } as any;

        mockGroupMemberRepository = {
            findByGroupIdAndUserId: jest.fn().mockResolvedValue(adminMembership),
            countByGroupId: jest.fn().mockResolvedValue(1),
        } as any;

        mockSportsRepository = {
            findById: jest.fn().mockResolvedValue({ id: 'sport-1', name: 'Soccer', isActive: true } as any),
        } as any;

        updateGroupUseCase = new UpdateGroupUseCase(
            mockGroupRepository,
            mockGroupMemberRepository,
            mockSportsRepository
        );
    });

    it('should update a group successfully', async () => {
        const result = await updateGroupUseCase.execute('user-1', dto);

        expect(mockGroupRepository.findById).toHaveBeenCalledWith(dto.id);
        expect(mockSportsRepository.findById).toHaveBeenCalledWith('sport-1');
        expect(mockGroupRepository.update).toHaveBeenCalled();
        expect(group.name).toBe('Updated Name');
        expect(result.name).toBe('Updated Name');
    });

    it('should throw GroupNotFoundError when group does not exist', async () => {
        mockGroupRepository.findById.mockResolvedValue(null);

        await expect(updateGroupUseCase.execute('user-1', dto)).rejects.toThrow(GroupNotFoundError);
    });

    it('should throw UserNotAuthorized when requester is not an admin', async () => {
        const memberMembership = GroupMember.create({
            groupId: group.id,
            userId: 'user-1',
            role: GroupRole.MEMBER,
            attendanceStatus: AttendanceStatus.PENDING
        });
        mockGroupMemberRepository.findByGroupIdAndUserId.mockResolvedValue(memberMembership);

        await expect(updateGroupUseCase.execute('user-1', dto)).rejects.toThrow(UserNotAuthorized);
    });

    it('should throw InvalidUserDataError when sport is inactive', async () => {
        mockSportsRepository.findById.mockResolvedValue({ id: 'sport-1', name: 'Soccer', isActive: false } as any);

        await expect(updateGroupUseCase.execute('user-1', dto)).rejects.toThrow(InvalidUserDataError);
        expect(mockGroupRepository.update).not.toHaveBeenCalled();
    });

    it('should throw InvalidUserDataError when date is in the past', async () => {
        const pastDto = { ...dto, eventDateTime: new Date(Date.now() - 10000) };

        await expect(updateGroupUseCase.execute('user-1', pastDto)).rejects.toThrow(InvalidUserDataError);
        expect(mockGroupRepository.update).not.toHaveBeenCalled();
    });
});
