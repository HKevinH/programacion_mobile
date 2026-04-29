import 'reflect-metadata';
import { RejectFriendRequestUseCase } from './RejectFriendRequestUseCase';
import { FriendRepository } from '../../../domain/repositories/FriendRepository';
import { FriendRequest, FriendRequestStatus } from '../../../domain/entities/FriendRequest';

describe('RejectFriendRequestUseCase', () => {
    let rejectFriendRequestUseCase: RejectFriendRequestUseCase;
    let mockFriendRepository: jest.Mocked<FriendRepository>;

    const request = new FriendRequest({
        id: 'req-1',
        senderId: 'user-1',
        receiverId: 'user-2',
        status: FriendRequestStatus.PENDING,
        createdAt: new Date(),
        updatedAt: new Date()
    });

    beforeEach(() => {
        mockFriendRepository = {
            findById: jest.fn().mockResolvedValue(request),
            updateStatus: jest.fn().mockResolvedValue(undefined),
        } as any;

        rejectFriendRequestUseCase = new RejectFriendRequestUseCase(mockFriendRepository);
    });

    it('should reject a friend request successfully', async () => {
        await rejectFriendRequestUseCase.execute('req-1', 'user-2');

        expect(mockFriendRepository.findById).toHaveBeenCalledWith('req-1');
        expect(mockFriendRepository.updateStatus).toHaveBeenCalled();
        expect(request.status).toBe(FriendRequestStatus.REJECTED);
    });

    it('should throw an error if the request is not found', async () => {
        mockFriendRepository.findById.mockResolvedValue(null);

        await expect(rejectFriendRequestUseCase.execute('not-found', 'user-2')).rejects.toThrow('Solicitud de amistad no encontrada');
        expect(mockFriendRepository.updateStatus).not.toHaveBeenCalled();
    });

    it('should throw an error if the receiver does not match', async () => {
        await expect(rejectFriendRequestUseCase.execute('req-1', 'user-3')).rejects.toThrow('No tienes permiso para rechazar esta solicitud');
        expect(mockFriendRepository.updateStatus).not.toHaveBeenCalled();
    });
});
