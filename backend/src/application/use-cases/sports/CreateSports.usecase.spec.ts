import 'reflect-metadata';
import { CreateSportsUseCase } from './CreateSports.usecase';
import { SportsRepository } from '../../../domain/repositories/SportsRepository';
import { UserRepository } from '../../../domain/repositories/UserRepository';
import { Logger } from '../../../shared/logger/Logger';
import { User, UserRole } from '../../../domain/entities/User';
import { Sports } from '../../../domain/entities/Sports';
import { UserNotAuthorized, UserNotFoundError } from '../../../domain/errors/DomainErrors';

describe('CreateSportsUseCase', () => {
    let createSportsUseCase: CreateSportsUseCase;
    let mockSportsRepository: jest.Mocked<SportsRepository>;
    let mockUserRepository: jest.Mocked<UserRepository>;
    let mockLogger: jest.Mocked<Logger>;

    const adminUser = User.create({
        id: 'admin-1',
        firstName: 'Admin',
        lastName: 'User',
        email: 'admin@example.com',
        birthDate: new Date('1980-01-01'),
        isOnline: true,
        role: UserRole.ADMIN
    });

    const dto = {
        name: 'Soccer',
        iconKey: 'football-outline'
    };

    beforeEach(() => {
        mockSportsRepository = {
            save: jest.fn().mockResolvedValue(undefined),
            findByName: jest.fn().mockResolvedValue(null),
            findById: jest.fn().mockResolvedValue(null),
            findAll: jest.fn().mockResolvedValue([]),
            update: jest.fn().mockResolvedValue(undefined),
            delete: jest.fn().mockResolvedValue(undefined),
        } as any;

        mockUserRepository = {
            findById: jest.fn().mockResolvedValue(adminUser),
        } as any;

        mockLogger = {
            info: jest.fn(),
            error: jest.fn(),
            warn: jest.fn(),
            debug: jest.fn(),
        } as any;

        createSportsUseCase = new CreateSportsUseCase(
            mockSportsRepository,
            mockUserRepository,
            mockLogger
        );
    });

    it('should create a sport successfully when requester is admin', async () => {
        const result = await createSportsUseCase.execute('admin-1', dto);

        expect(mockUserRepository.findById).toHaveBeenCalledWith('admin-1');
        expect(mockSportsRepository.findByName).toHaveBeenCalledWith('Soccer');
        expect(mockSportsRepository.save).toHaveBeenCalled();
        expect(result.name).toBe('Soccer');
        expect(result.iconKey).toBe('football-outline');
    });

    it('should throw UserNotFoundError when requester does not exist', async () => {
        mockUserRepository.findById.mockResolvedValue(null);

        await expect(createSportsUseCase.execute('non-existent', dto)).rejects.toThrow(UserNotFoundError);
    });

    it('should throw UserNotAuthorized when requester is not an admin', async () => {
        const regularUser = User.create({ ...adminUser.toPrimitives(), role: UserRole.ATHLETE });
        mockUserRepository.findById.mockResolvedValue(regularUser);

        await expect(createSportsUseCase.execute('user-1', dto)).rejects.toThrow(UserNotAuthorized);
    });

    it('should throw error when sport icon key is invalid', async () => {
        const invalidDto = { ...dto, iconKey: 'invalid-icon' };

        await expect(createSportsUseCase.execute('admin-1', invalidDto)).rejects.toThrow('Icon key "invalid-icon" is not allowed');
    });

    it('should throw error when sport name already exists', async () => {
        mockSportsRepository.findByName.mockResolvedValue(Sports.create(dto));

        await expect(createSportsUseCase.execute('admin-1', dto)).rejects.toThrow('Un deporte con ese nombre ya existe');
    });
});
