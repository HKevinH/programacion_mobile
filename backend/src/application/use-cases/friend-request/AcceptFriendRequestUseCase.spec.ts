import 'reflect-metadata';
import { AcceptFriendRequestUseCase } from './AcceptFriendRequestUseCase';
import { FriendRepository } from '../../../domain/repositories/FriendRepository';
import { EventBusService } from '../../../application/services/EventBusService';
import { FriendRequest, FriendRequestStatus } from '../../../domain/entities/FriendRequest';

describe('AcceptFriendRequestUseCase', () => {
    let acceptFriendRequestUseCase: AcceptFriendRequestUseCase;
    let mockFriendRepository: jest.Mocked<FriendRepository>;
    let mockEventBus: jest.Mocked<EventBusService>;

    const request = new FriendRequest({
        id: 'req-123',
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

        mockEventBus = {
            publish: jest.fn().mockResolvedValue(undefined),
        } as any;

        acceptFriendRequestUseCase = new AcceptFriendRequestUseCase(
            mockFriendRepository,
            mockEventBus
        );
    });

    it('should accept a friend request successfully', async () => {
        await acceptFriendRequestUseCase.execute('req-123', 'user-2');

        expect(mockFriendRepository.findById).toHaveBeenCalledWith('req-123');
        expect(mockFriendRepository.updateStatus).toHaveBeenCalled();
        expect(mockEventBus.publish).toHaveBeenCalled();
        expect(request.status).toBe(FriendRequestStatus.ACCEPTED);
    });

    it('should throw an error if the request is not found', async () => {
        mockFriendRepository.findById.mockResolvedValue(null);

        await expect(acceptFriendRequestUseCase.execute('not-found', 'user-2')).rejects.toThrow('Solicitud de amistad no encontrada');
        expect(mockFriendRepository.updateStatus).not.toHaveBeenCalled();
    });

    it('should throw an error if the user has no permission', async () => {
        await expect(acceptFriendRequestUseCase.execute('req-123', 'some-other-user')).rejects.toThrow('No tienes permiso para aceptar esta solicitud');
        expect(mockFriendRepository.updateStatus).not.toHaveBeenCalled();
    });
});
