import 'reflect-metadata';
import { GetUserUseCase } from './GetUser.usecase';
import { UserRepository } from '../../../domain/repositories/UserRepository';
import { Logger } from '../../../shared/logger/Logger';
import { User, UserRole } from '../../../domain/entities/User';
import { UserNotFoundError } from '../../../domain/errors/DomainErrors';

describe('GetUserUseCase', () => {
    let getUserUseCase: GetUserUseCase;
    let mockUserRepository: jest.Mocked<UserRepository>;
    let mockLogger: jest.Mocked<Logger>;

    const user = User.create({
        id: 'user-123',
        firstName: 'John',
        lastName: 'Doe',
        email: 'john@example.com',
        birthDate: new Date('1990-01-01'),
        isOnline: false,
        role: UserRole.ATHLETE
    });

    beforeEach(() => {
        mockUserRepository = {
            findById: jest.fn(),
        } as any;

        mockLogger = {
            info: jest.fn(),
            error: jest.fn(),
            warn: jest.fn(),
            debug: jest.fn(),
        } as any;

        getUserUseCase = new GetUserUseCase(
            mockUserRepository,
            mockLogger
        );
    });

    it('should get an existing user successfully', async () => {
        mockUserRepository.findById.mockResolvedValue(user);

        const result = await getUserUseCase.execute('user-123');

        expect(mockUserRepository.findById).toHaveBeenCalledWith('user-123');
        expect(result.id).toBe(user.toPrimitives().id);
        expect(result.email).toBe(user.toPrimitives().email);
    });

    it('should throw UserNotFoundError when user does not exist', async () => {
        mockUserRepository.findById.mockResolvedValue(null);

        await expect(getUserUseCase.execute('not-found')).rejects.toThrow(UserNotFoundError);
        expect(mockUserRepository.findById).toHaveBeenCalledWith('not-found');
    });
});
