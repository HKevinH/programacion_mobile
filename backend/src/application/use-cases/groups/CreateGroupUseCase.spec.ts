import 'reflect-metadata';
import { CreateGroupUseCase } from './CreateGroupUseCase';
import { GroupRepository } from '../../../domain/repositories/GroupRepository';
import { GroupMemberRepository } from '../../../domain/repositories/GroupMemberRepository';
import { SportsRepository } from '../../../domain/repositories/SportsRepository';
import { ReservationReadRepository } from '../../../domain/repositories/ReservationReadRepository';
import { UserRepository } from '../../../domain/repositories/UserRepository';
import { Logger } from '../../../shared/logger/Logger';
import { CreateGroupDTO } from '../../dto/GroupDTO';
import { User, UserRole } from '../../../domain/entities/User';
import { InvalidUserDataError, UserNotFoundError } from '../../../domain/errors/DomainErrors';
import { GroupRole, AttendanceStatus } from '../../../domain/entities/GroupMember';

describe('CreateGroupUseCase', () => {
    let createGroupUseCase: CreateGroupUseCase;
    let mockGroupRepository: jest.Mocked<GroupRepository>;
    let mockGroupMemberRepository: jest.Mocked<GroupMemberRepository>;
    let mockSportsRepository: jest.Mocked<SportsRepository>;
    let mockReservationRepository: jest.Mocked<ReservationReadRepository>;
    let mockUserRepository: jest.Mocked<UserRepository>;
    let mockLogger: jest.Mocked<Logger>;

    const requesterUser = User.create({
        id: 'user-1',
        firstName: 'John',
        lastName: 'Doe',
        email: 'john@example.com',
        birthDate: new Date('1990-01-01'),
        isOnline: true,
        role: UserRole.ATHLETE
    });

    const activeSport = { id: 'sport-1', name: 'Soccer', isActive: true };

    const dto: CreateGroupDTO = {
        name: 'Weekend Soccer',
        description: 'Fun weekend games',
        sportId: 'sport-1',
        eventDateTime: new Date()
    };

    beforeEach(() => {
        mockGroupRepository = {
            save: jest.fn().mockResolvedValue(undefined),
        } as any;

        mockGroupMemberRepository = {
            save: jest.fn().mockResolvedValue(undefined),
        } as any;

        mockSportsRepository = {
            findById: jest.fn().mockResolvedValue(activeSport),
        } as any;

        mockReservationRepository = {
            canUseReservation: jest.fn().mockResolvedValue(true),
        } as any;

        mockUserRepository = {
            findById: jest.fn().mockResolvedValue(requesterUser),
        } as any;

        mockLogger = {
            info: jest.fn(),
            error: jest.fn(),
            warn: jest.fn(),
            debug: jest.fn(),
        } as any;

        createGroupUseCase = new CreateGroupUseCase(
            mockGroupRepository,
            mockGroupMemberRepository,
            mockSportsRepository,
            mockReservationRepository,
            mockUserRepository,
            mockLogger
        );
    });

    it('should create a group successfully', async () => {
        const result = await createGroupUseCase.execute('user-1', dto);

        expect(mockUserRepository.findById).toHaveBeenCalledWith('user-1');
        expect(mockSportsRepository.findById).toHaveBeenCalledWith(dto.sportId);
        expect(mockGroupRepository.save).toHaveBeenCalled();
        expect(mockGroupMemberRepository.save).toHaveBeenCalled();

        expect(result.name).toBe(dto.name);
        expect(result.membersCount).toBe(1);
        expect(result.myRole).toBe(GroupRole.ADMIN);
        expect(result.myAttendanceStatus).toBe(AttendanceStatus.PENDING);
    });

    it('should throw UserNotFoundError when requester does not exist', async () => {
        mockUserRepository.findById.mockResolvedValue(null);

        await expect(createGroupUseCase.execute('not-found', dto)).rejects.toThrow(UserNotFoundError);
        expect(mockGroupRepository.save).not.toHaveBeenCalled();
    });

    it('should throw InvalidUserDataError when sport does not exist or is inactive', async () => {
        mockSportsRepository.findById.mockResolvedValue({ ...activeSport, isActive: false } as any);

        await expect(createGroupUseCase.execute('user-1', dto)).rejects.toThrow(InvalidUserDataError);
        expect(mockGroupRepository.save).not.toHaveBeenCalled();
    });

    it('should check reservation availability if courtReservationId is provided', async () => {
        const dtoWithReservation = { ...dto, courtReservationId: 'res-1' };

        await createGroupUseCase.execute('user-1', dtoWithReservation);

        expect(mockReservationRepository.canUseReservation).toHaveBeenCalledWith('res-1', 'user-1');
    });

    it('should throw InvalidUserDataError if reservation cannot be used', async () => {
        const dtoWithReservation = { ...dto, courtReservationId: 'res-1' };
        mockReservationRepository.canUseReservation.mockResolvedValue(false);

        await expect(createGroupUseCase.execute('user-1', dtoWithReservation)).rejects.toThrow(InvalidUserDataError);
        expect(mockGroupRepository.save).not.toHaveBeenCalled();
    });
});
