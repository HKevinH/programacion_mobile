import 'reflect-metadata';
import { GetPendingRequestsUseCase } from './GetPendingRequestsUseCase';
import { FriendRepository } from '../../../domain/repositories/FriendRepository';
import { FriendRequest, FriendRequestStatus } from '../../../domain/entities/FriendRequest';

describe('GetPendingRequestsUseCase', () => {
    let getPendingRequestsUseCase: GetPendingRequestsUseCase;
    let mockFriendRepository: jest.Mocked<FriendRepository>;

    const pendingRequests = [
        new FriendRequest({
            id: 'req-1',
            senderId: 'user-2',
            receiverId: 'user-1',
            status: FriendRequestStatus.PENDING,
            createdAt: new Date(),
            updatedAt: new Date()
        })
    ];

    beforeEach(() => {
        mockFriendRepository = {
            findPendingForUser: jest.fn().mockResolvedValue(pendingRequests),
        } as any;

        getPendingRequestsUseCase = new GetPendingRequestsUseCase(mockFriendRepository);
    });

    it('should retrieve pending requests successfully', async () => {
        const result = await getPendingRequestsUseCase.execute('user-1');

        expect(mockFriendRepository.findPendingForUser).toHaveBeenCalledWith('user-1');
        expect(result).toHaveLength(1);
        expect(result[0].status).toBe(FriendRequestStatus.PENDING);
    });
});
