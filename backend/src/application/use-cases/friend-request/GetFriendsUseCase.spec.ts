import 'reflect-metadata';
import { GetFriendsUseCase } from './GetFriendsUseCase';
import { FriendRepository } from '../../../domain/repositories/FriendRepository';
import { FriendRequest, FriendRequestStatus } from '../../../domain/entities/FriendRequest';

describe('GetFriendsUseCase', () => {
    let getFriendsUseCase: GetFriendsUseCase;
    let mockFriendRepository: jest.Mocked<FriendRepository>;

    const friends = [
        new FriendRequest({
            id: 'req-1',
            senderId: 'user-1',
            receiverId: 'user-2',
            status: FriendRequestStatus.ACCEPTED,
            createdAt: new Date(),
            updatedAt: new Date()
        })
    ];

    beforeEach(() => {
        mockFriendRepository = {
            findFriends: jest.fn().mockResolvedValue(friends),
        } as any;

        getFriendsUseCase = new GetFriendsUseCase(mockFriendRepository);
    });

    it('should retrieve a list of friends successfully', async () => {
        const result = await getFriendsUseCase.execute('user-1');

        expect(mockFriendRepository.findFriends).toHaveBeenCalledWith('user-1');
        expect(result).toHaveLength(1);
        expect(result[0].id).toBe('req-1');
    });
});
