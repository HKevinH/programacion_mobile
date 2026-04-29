import 'reflect-metadata';
import { RemoveFriendUseCase } from './RemoveFriendUseCase';
import { FriendRepository } from '../../../domain/repositories/FriendRepository';

describe('RemoveFriendUseCase', () => {
    let removeFriendUseCase: RemoveFriendUseCase;
    let mockFriendRepository: jest.Mocked<FriendRepository>;

    beforeEach(() => {
        mockFriendRepository = {
            areFriends: jest.fn().mockResolvedValue(true),
            removeFriendship: jest.fn().mockResolvedValue(undefined),
        } as any;

        removeFriendUseCase = new RemoveFriendUseCase(mockFriendRepository);
    });

    it('should remove a friendship successfully', async () => {
        await removeFriendUseCase.execute('user-1', 'user-2');

        expect(mockFriendRepository.areFriends).toHaveBeenCalledWith('user-1', 'user-2');
        expect(mockFriendRepository.removeFriendship).toHaveBeenCalledWith('user-1', 'user-2');
    });

    it('should throw an error if the users are not friends', async () => {
        mockFriendRepository.areFriends.mockResolvedValue(false);

        await expect(removeFriendUseCase.execute('user-1', 'user-2')).rejects.toThrow('Estos usuarios no son amigos');
        expect(mockFriendRepository.removeFriendship).not.toHaveBeenCalled();
    });
});
