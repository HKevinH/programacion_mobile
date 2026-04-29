import 'reflect-metadata';
import { CreateUserUseCase, CreateUserDTO } from './CreateUser.usecase';
import { UserRepository } from '../../../domain/repositories/UserRepository';
import { FirebaseAuthService, AuthUserRecord } from '../../../infrastructure/auth/FirebaseAuthService';
import { Logger } from '../../../shared/logger/Logger';
import { UserRole } from '../../../domain/entities/User';

describe('CreateUserUseCase', () => {
    let createUserUseCase: CreateUserUseCase;
    let mockUserRepository: jest.Mocked<UserRepository>;
    let mockAuthService: jest.Mocked<FirebaseAuthService>;
    let mockLogger: jest.Mocked<Logger>;

    const dto: CreateUserDTO = {
        firstName: 'John',
        lastName: 'Doe',
        email: 'john@example.com',
        password: 'password123',
        birthDate: '1990-01-01',
        role: UserRole.ATHLETE
    };

    const authUser: AuthUserRecord = {
        id: 'user-123',
        email: 'john@example.com',
        displayName: 'John Doe',
        emailVerified: false
    };

    beforeEach(() => {
        mockUserRepository = {
            save: jest.fn(),
            findById: jest.fn(),
            findByEmail: jest.fn(),
            findAll: jest.fn(),
            findOnlineUsers: jest.fn(),
            searchByQuery: jest.fn(),
            delete: jest.fn(),
        } as any;

        mockAuthService = {
            createUser: jest.fn().mockResolvedValue(authUser),
            deleteUser: jest.fn().mockResolvedValue(undefined),
        } as any;

        mockLogger = {
            info: jest.fn(),
            error: jest.fn(),
            warn: jest.fn(),
            debug: jest.fn(),
        } as any;

        createUserUseCase = new CreateUserUseCase(
            mockUserRepository,
            mockAuthService,
            mockLogger
        );
    });

    it('should create a user successfully', async () => {
        const result = await createUserUseCase.execute(dto);

        expect(mockAuthService.createUser).toHaveBeenCalledWith({
            email: dto.email,
            password: dto.password,
            displayName: `${dto.firstName} ${dto.lastName}`
        });

        expect(mockUserRepository.save).toHaveBeenCalled();
        expect(result).toEqual({
            id: authUser.id,
            email: authUser.email,
            firstName: dto.firstName,
            lastName: dto.lastName,
            fullName: 'John Doe',
            role: dto.role
        });
    });

    it('should rollback auth user if saving to repository fails', async () => {
        const error = new Error('Database error');
        mockUserRepository.save.mockRejectedValue(error);

        await expect(createUserUseCase.execute(dto)).rejects.toThrow('Database error');

        expect(mockAuthService.createUser).toHaveBeenCalled();
        expect(mockAuthService.deleteUser).toHaveBeenCalledWith(authUser.id);
        expect(mockLogger.error).toHaveBeenCalledWith(
            expect.stringContaining('Error saving to Firestore, rolling back Auth user')
        );
    });
});
