import 'reflect-metadata';
import { GetSentRequestsUseCase } from './GetSentRequestsUseCase';
import { FriendRepository } from '../../../domain/repositories/FriendRepository';
import { FriendRequest, FriendRequestStatus } from '../../../domain/entities/FriendRequest';

describe('GetSentRequestsUseCase', () => {
    let getSentRequestsUseCase: GetSentRequestsUseCase;
    let mockFriendRepository: jest.Mocked<FriendRepository>;

    const sentRequests = [
        new FriendRequest({
            id: 'req-1',
            senderId: 'user-1',
            receiverId: 'user-2',
            status: FriendRequestStatus.PENDING,
            createdAt: new Date(),
            updatedAt: new Date()
        })
    ];

    beforeEach(() => {
        mockFriendRepository = {
            findSentByUser: jest.fn().mockResolvedValue(sentRequests),
        } as any;

        getSentRequestsUseCase = new GetSentRequestsUseCase(mockFriendRepository);
    });

    it('should retrieve sent requests successfully', async () => {
        const result = await getSentRequestsUseCase.execute('user-1');

        expect(mockFriendRepository.findSentByUser).toHaveBeenCalledWith('user-1');
        expect(result).toHaveLength(1);
        expect(result[0].senderId).toBe('user-1');
    });
});
