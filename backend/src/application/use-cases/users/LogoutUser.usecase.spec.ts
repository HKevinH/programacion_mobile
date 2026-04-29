import 'reflect-metadata';
import { LogoutUserUseCase, LogoutUserDTO } from './LogoutUser.usecase';
import { UserRepository } from '../../../domain/repositories/UserRepository';
import { Logger } from '../../../shared/logger/Logger';
import { User, UserRole } from '../../../domain/entities/User';
import { UserNotFoundError } from '../../../domain/errors/DomainErrors';

describe('LogoutUserUseCase', () => {
    let logoutUserUseCase: LogoutUserUseCase;
    let mockUserRepository: jest.Mocked<UserRepository>;
    let mockLogger: jest.Mocked<Logger>;

    const user = User.create({
        id: 'user-123',
        firstName: 'John',
        lastName: 'Doe',
        email: 'john@example.com',
        birthDate: new Date('1990-01-01'),
        isOnline: true,
        role: UserRole.ATHLETE
    });

    const dto: LogoutUserDTO = {
        userId: 'user-123'
    };

    beforeEach(() => {
        mockUserRepository = {
            findById: jest.fn().mockResolvedValue(user),
            save: jest.fn().mockResolvedValue(undefined),
        } as any;

        mockLogger = {
            info: jest.fn(),
            error: jest.fn(),
            warn: jest.fn(),
            debug: jest.fn(),
        } as any;

        logoutUserUseCase = new LogoutUserUseCase(
            mockUserRepository,
            mockLogger
        );
    });

    it('should logout an existing user successfully', async () => {
        const result = await logoutUserUseCase.execute(dto);

        expect(mockUserRepository.findById).toHaveBeenCalledWith(dto.userId);
        expect(mockUserRepository.save).toHaveBeenCalled();
        expect(user.isOnline).toBe(false);
        expect(result.userId).toBe(dto.userId);
        expect(result.message).toBe('Logout successful');
    });

    it('should throw UserNotFoundError when user does not exist', async () => {
        mockUserRepository.findById.mockResolvedValue(null);

        await expect(logoutUserUseCase.execute({ userId: 'not-found' })).rejects.toThrow(UserNotFoundError);
        expect(mockUserRepository.save).not.toHaveBeenCalled();
    });
});
