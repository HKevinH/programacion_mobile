import 'reflect-metadata';
import { ConnectUserUseCase } from './ConnectUser.usecase';
import { UserRepository } from '../../../domain/repositories/UserRepository';
import { Logger } from '../../../shared/logger/Logger';
import { ConnectUserDTO } from '../../dto/UserDTO';
import { User, UserRole } from '../../../domain/entities/User';

describe('ConnectUserUseCase', () => {
    let connectUserUseCase: ConnectUserUseCase;
    let mockUserRepository: jest.Mocked<UserRepository>;
    let mockLogger: jest.Mocked<Logger>;

    const dto: ConnectUserDTO = {
        email: 'john@example.com',
    };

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
            findByEmail: jest.fn(),
            save: jest.fn().mockResolvedValue(undefined),
        } as any;

        mockLogger = {
            info: jest.fn(),
            error: jest.fn(),
            warn: jest.fn(),
            debug: jest.fn(),
        } as any;

        connectUserUseCase = new ConnectUserUseCase(
            mockUserRepository,
            mockLogger
        );
    });

    it('should connect an existing user and set isOnline to true', async () => {
        mockUserRepository.findByEmail.mockResolvedValue(user);

        const result = await connectUserUseCase.execute(dto);

        expect(mockUserRepository.findByEmail).toHaveBeenCalledWith(dto.email);
        expect(mockUserRepository.save).toHaveBeenCalled();
        expect(result?.isOnline).toBe(true);
    });

    it('should return null if user does not exist', async () => {
        mockUserRepository.findByEmail.mockResolvedValue(null);

        const result = await connectUserUseCase.execute(dto);

        expect(mockUserRepository.findByEmail).toHaveBeenCalledWith(dto.email);
        expect(mockUserRepository.save).not.toHaveBeenCalled();
        expect(result).toBeNull();
    });
});
