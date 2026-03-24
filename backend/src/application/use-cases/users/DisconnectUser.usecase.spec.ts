import 'reflect-metadata';
import { DisconnectUserUseCase } from './DisconnectUser.usecase';
import { UserRepository } from '../../../domain/repositories/UserRepository';
import { Logger } from '../../../shared/logger/Logger';
import { User, UserRole } from '../../../domain/entities/User';
import { UserNotFoundError } from '../../../domain/errors/DomainErrors';

describe('DisconnectUserUseCase', () => {
    let disconnectUserUseCase: DisconnectUserUseCase;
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

    beforeEach(() => {
        mockUserRepository = {
            findById: jest.fn(),
            save: jest.fn().mockResolvedValue(undefined),
        } as any;

        mockLogger = {
            info: jest.fn(),
            error: jest.fn(),
            warn: jest.fn(),
            debug: jest.fn(),
        } as any;

        disconnectUserUseCase = new DisconnectUserUseCase(
            mockUserRepository,
            mockLogger
        );
    });

    it('should disconnect an existing user successfully', async () => {
        mockUserRepository.findById.mockResolvedValue(user);

        const result = await disconnectUserUseCase.execute('user-123');

        expect(mockUserRepository.findById).toHaveBeenCalledWith('user-123');
        expect(mockUserRepository.save).toHaveBeenCalled();
        expect(result.isOnline).toBe(false);
    });

    it('should throw UserNotFoundError when user does not exist', async () => {
        mockUserRepository.findById.mockResolvedValue(null);

        await expect(disconnectUserUseCase.execute('not-found')).rejects.toThrow(UserNotFoundError);
        expect(mockUserRepository.save).not.toHaveBeenCalled();
    });
});
