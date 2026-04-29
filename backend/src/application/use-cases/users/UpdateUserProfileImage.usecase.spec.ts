import 'reflect-metadata';
import { UpdateUserProfileImageUseCase, UpdateUserProfileImageInput } from './UpdateUserProfileImage.usecase';
import { UserRepository } from '../../../domain/repositories/UserRepository';
import { ProfileImageStorageService } from '../../../domain/repositories/ProfileImageStorageService';
import { Logger } from '../../../shared/logger/Logger';
import { User, UserRole } from '../../../domain/entities/User';
import { UserNotAuthorized, UserNotFoundError, ValidationError } from '../../../domain/errors/DomainErrors';

describe('UpdateUserProfileImageUseCase', () => {
    let updateUserProfileImageUseCase: UpdateUserProfileImageUseCase;
    let mockUserRepo: jest.Mocked<UserRepository>;
    let mockProfileImageStorage: jest.Mocked<ProfileImageStorageService>;
    let mockLogger: jest.Mocked<Logger>;

    const user = User.create({
        id: 'user-1',
        firstName: 'Alice',
        lastName: 'Doe',
        email: 'alice@example.com',
        birthDate: new Date('1990-01-01'),
        isOnline: true,
        role: UserRole.ATHLETE
    });

    const validFile = {
        fileBuffer: Buffer.from('dummy image content'),
        mimeType: 'image/jpeg',
        originalName: 'profile.jpg',
        fileSize: 1024
    };

    const input: UpdateUserProfileImageInput = {
        requesterUserId: 'user-1',
        targetUserId: 'user-1',
        ...validFile
    };

    beforeEach(() => {
        mockUserRepo = {
            findById: jest.fn().mockResolvedValue(user),
            save: jest.fn().mockResolvedValue(undefined),
        } as any;

        mockProfileImageStorage = {
            uploadUserProfileImage: jest.fn().mockResolvedValue('http://storage.com/profile-1.jpg'),
        } as any;

        mockLogger = {
            info: jest.fn(),
            error: jest.fn(),
            warn: jest.fn(),
            debug: jest.fn(),
        } as any;

        updateUserProfileImageUseCase = new UpdateUserProfileImageUseCase(
            mockUserRepo,
            mockProfileImageStorage,
            mockLogger
        );
    });

    it('should update profile image successfully', async () => {
        const result = await updateUserProfileImageUseCase.execute(input);

        expect(mockUserRepo.findById).toHaveBeenCalledWith('user-1');
        expect(mockProfileImageStorage.uploadUserProfileImage).toHaveBeenCalled();
        expect(mockUserRepo.save).toHaveBeenCalled();
        expect(result.profileImageUrl).toBe('http://storage.com/profile-1.jpg');
    });

    it('should throw UserNotAuthorized when requester is not target user', async () => {
        const unauthorizedInput = { ...input, requesterUserId: 'user-2' };

        await expect(updateUserProfileImageUseCase.execute(unauthorizedInput)).rejects.toThrow(UserNotAuthorized);
    });

    it('should throw ValidationError when mimeType is unsupported', async () => {
        const invalidTypeInput = { ...input, mimeType: 'text/plain' };

        await expect(updateUserProfileImageUseCase.execute(invalidTypeInput)).rejects.toThrow(ValidationError);
    });

    it('should throw ValidationError when fileSize is too large', async () => {
        const tooBigInput = { ...input, fileSize: 6 * 1024 * 1024 };

        await expect(updateUserProfileImageUseCase.execute(tooBigInput)).rejects.toThrow(ValidationError);
    });

    it('should throw UserNotFoundError when target user does not exist', async () => {
        mockUserRepo.findById.mockResolvedValue(null);

        await expect(updateUserProfileImageUseCase.execute(input)).rejects.toThrow(UserNotFoundError);
    });
});
