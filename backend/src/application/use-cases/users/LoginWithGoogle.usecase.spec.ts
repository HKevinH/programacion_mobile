import 'reflect-metadata';
import { LoginWithGoogleUseCase, LoginWithGoogleDTO } from './LoginWithGoogle.usecase';
import { UserRepository } from '../../../domain/repositories/UserRepository';
import { FirebaseAuthService, GoogleLoginResult } from '../../../infrastructure/auth/FirebaseAuthService';
import { Logger } from '../../../shared/logger/Logger';
import { User, UserRole } from '../../../domain/entities/User';

describe('LoginWithGoogleUseCase', () => {
    let loginWithGoogleUseCase: LoginWithGoogleUseCase;
    let mockUserRepository: jest.Mocked<UserRepository>;
    let mockAuthService: jest.Mocked<FirebaseAuthService>;
    let mockLogger: jest.Mocked<Logger>;

    const googleResult: GoogleLoginResult = {
        accessToken: 'google-access-token',
        refreshToken: 'google-refresh-token',
        expiresIn: '3600',
        localId: 'google-user-123',
        email: 'google@example.com',
        displayName: 'Google User',
        photoUrl: 'https://google.com/photo.png'
    };

    const dto: LoginWithGoogleDTO = { idToken: 'valid-google-token' };

    beforeEach(() => {
        mockUserRepository = {
            findById: jest.fn(),
            save: jest.fn().mockResolvedValue(undefined),
        } as any;

        mockAuthService = {
            loginWithGoogle: jest.fn().mockResolvedValue(googleResult),
        } as any;

        mockLogger = {
            info: jest.fn(), error: jest.fn(), warn: jest.fn(), debug: jest.fn(),
        } as any;

        loginWithGoogleUseCase = new LoginWithGoogleUseCase(mockUserRepository, mockAuthService, mockLogger);
    });

    it('should create and login a new user', async () => {
        mockUserRepository.findById.mockResolvedValue(null);

        const result = await loginWithGoogleUseCase.execute(dto);

        expect(mockAuthService.loginWithGoogle).toHaveBeenCalledWith(dto.idToken);
        expect(mockUserRepository.save).toHaveBeenCalled();
        expect(result.id).toBe(googleResult.localId);
        expect(result.isNewUser).toBe(true);
    });

    it('should login an existing user and update photo if changed', async () => {
        const existingUser = User.create({
            id: googleResult.localId,
            firstName: 'Google', lastName: 'User',
            email: googleResult.email,
            birthDate: new Date(0), isOnline: false,
            role: UserRole.ATHLETE, profileImageUrl: 'old-photo.png'
        });
        mockUserRepository.findById.mockResolvedValue(existingUser);

        const result = await loginWithGoogleUseCase.execute(dto);

        expect(result.isNewUser).toBe(false);
        expect(existingUser.profileImageUrl).toBe(googleResult.photoUrl);
    });

    it('should handle missing display name', async () => {
        mockUserRepository.findById.mockResolvedValue(null);
        mockAuthService.loginWithGoogle.mockResolvedValue({ ...googleResult, displayName: undefined });

        const result = await loginWithGoogleUseCase.execute(dto);

        expect(result.firstName).toBe('Usuario');
        expect(result.lastName).toBe('NA');
    });
});
