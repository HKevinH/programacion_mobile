import 'reflect-metadata';
import { RegisterPushTokenUseCase } from './RegisterPushTokenUseCase';
import { PushTokenRepository } from 'application/ports/PushTokenRepository';

describe('RegisterPushTokenUseCase', () => {
    let registerPushTokenUseCase: RegisterPushTokenUseCase;
    let mockPushTokenRepository: jest.Mocked<PushTokenRepository>;

    beforeEach(() => {
        mockPushTokenRepository = {
            upsert: jest.fn().mockResolvedValue(undefined),
            removeByToken: jest.fn().mockResolvedValue(undefined),
            findByUserId: jest.fn().mockResolvedValue([]),
        } as any;

        registerPushTokenUseCase = new RegisterPushTokenUseCase(mockPushTokenRepository);
    });

    it('should register push token successfully', async () => {
        const input = {
            userId: 'user-1',
            token: 'valid-token',
            platform: 'ios' as const
        };

        await registerPushTokenUseCase.execute(input);

        expect(mockPushTokenRepository.upsert).toHaveBeenCalledWith(input);
    });

    it('should throw error if token is empty', async () => {
        const input = {
            userId: 'user-1',
            token: '  ',
            platform: 'android' as const
        };

        await expect(registerPushTokenUseCase.execute(input)).rejects.toThrow('Push token is required');
        expect(mockPushTokenRepository.upsert).not.toHaveBeenCalled();
    });
});
