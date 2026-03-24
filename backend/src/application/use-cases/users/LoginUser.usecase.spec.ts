import 'reflect-metadata';
import { LoginUserUseCase, LoginUserDTO } from './LoginUser.usecase';
import { UserRepository } from '../../../domain/repositories/UserRepository';
import { FirebaseAuthService, LoginResult } from '../../../infrastructure/auth/FirebaseAuthService';
import { Logger } from '../../../shared/logger/Logger';
import { User, UserRole } from '../../../domain/entities/User';

describe('LoginUserUseCase', () => {
    let loginUserUseCase: LoginUserUseCase;
    let mockUserRepository: jest.Mocked<UserRepository>;
    let mockAuthService: jest.Mocked<FirebaseAuthService>;
    let mockLogger: jest.Mocked<Logger>;

    const dto: LoginUserDTO = {
        email: 'john@example.com',
        password: 'password123'
    };

    const authResult: LoginResult = {
        accessToken: 'access-token',
        refreshToken: 'refresh-token',
        expiresIn: '3600',
        localId: 'user-123',
        email: 'john@example.com'
    };

    const user = User.create({
        id: 'user-123',
        firstName: 'John',
        lastName: 'Doe',
        email: 'john@example.com',
        birthDate: new Date('1990-01-01'),
        isOnline: false,
        role: UserRole.ATHLETE,
        athletePreferences: null
    });

    beforeEach(() => {
        mockUserRepository = {
            findById: jest.fn().mockResolvedValue(user),
            save: jest.fn().mockResolvedValue(undefined),
        } as any;

        mockAuthService = {
            login: jest.fn().mockResolvedValue(authResult),
        } as any;

        mockLogger = {
            info: jest.fn(),
            error: jest.fn(),
            warn: jest.fn(),
            debug: jest.fn(),
        } as any;

        loginUserUseCase = new LoginUserUseCase(
            mockUserRepository,
            mockAuthService,
            mockLogger
        );
    });

    it('should login successfully and return full user data', async () => {
        const result = await loginUserUseCase.execute(dto);

        expect(mockAuthService.login).toHaveBeenCalledWith(dto.email, dto.password);
        expect(mockUserRepository.findById).toHaveBeenCalledWith(authResult.localId);
        expect(mockUserRepository.save).toHaveBeenCalled(); // Should update online status
        
        expect(result.id).toBe(user.toPrimitives().id);
        expect(result.accessToken).toBe(authResult.accessToken);
        expect(result.fullName).toBe('John Doe');
    });

    it('should throw error if user authenticated but not found in Firestore', async () => {
        mockUserRepository.findById.mockResolvedValue(null);

        await expect(loginUserUseCase.execute(dto)).rejects.toThrow('Usuario no encontrado en el sistema');
        
        expect(mockAuthService.login).toHaveBeenCalled();
        expect(mockLogger.error).toHaveBeenCalledWith(
            expect.stringContaining('User authenticated but not found in Firestore')
        );
    });

    it('should propagate error if auth service fails', async () => {
        mockAuthService.login.mockRejectedValue(new Error('Invalid credentials'));

        await expect(loginUserUseCase.execute(dto)).rejects.toThrow('Invalid credentials');
    });
});
