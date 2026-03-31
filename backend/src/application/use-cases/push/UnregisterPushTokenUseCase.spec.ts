import 'reflect-metadata';
import { UnregisterPushTokenUseCase } from './UnregisterPushTokenUseCase';
import { PushTokenRepository } from 'application/ports/PushTokenRepository';

describe('UnregisterPushTokenUseCase', () => {
    let unregisterPushTokenUseCase: UnregisterPushTokenUseCase;
    let mockPushTokenRepository: jest.Mocked<PushTokenRepository>;

    beforeEach(() => {
        mockPushTokenRepository = {
            upsert: jest.fn().mockResolvedValue(undefined),
            removeByToken: jest.fn().mockResolvedValue(undefined),
            findByUserId: jest.fn().mockResolvedValue([]),
        } as any;

        unregisterPushTokenUseCase = new UnregisterPushTokenUseCase(mockPushTokenRepository);
    });

    it('should unregister push token successfully', async () => {
        const userId = 'user-1';
        const token = 'valid-token';

        await unregisterPushTokenUseCase.execute(userId, token);

        expect(mockPushTokenRepository.removeByToken).toHaveBeenCalledWith(userId, token);
    });

    it('should throw error if token is empty', async () => {
        const userId = 'user-1';
        const token = '  ';

        await expect(unregisterPushTokenUseCase.execute(userId, token)).rejects.toThrow('Push token is required');
        expect(mockPushTokenRepository.removeByToken).not.toHaveBeenCalled();
    });
});
