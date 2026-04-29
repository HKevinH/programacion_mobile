import 'reflect-metadata';
import { SendFriendRequestUseCase } from './SendFriendRequestUseCase';
import { FriendRepository } from '../../../domain/repositories/FriendRepository';
import { EventBusService } from '../../../application/services/EventBusService';
import { FriendRequest } from '../../../domain/entities/FriendRequest';

describe('SendFriendRequestUseCase', () => {
    let sendFriendRequestUseCase: SendFriendRequestUseCase;
    let mockFriendRepository: jest.Mocked<FriendRepository>;
    let mockEventBus: jest.Mocked<EventBusService>;

    beforeEach(() => {
        mockFriendRepository = {
            findPending: jest.fn().mockResolvedValue(null),
            areFriends: jest.fn().mockResolvedValue(false),
            createRequest: jest.fn().mockResolvedValue(undefined),
        } as any;

        mockEventBus = {
            publish: jest.fn().mockResolvedValue(undefined),
        } as any;

        sendFriendRequestUseCase = new SendFriendRequestUseCase(
            mockFriendRepository,
            mockEventBus
        );
    });

    it('should send a friend request successfully', async () => {
        await sendFriendRequestUseCase.execute('user-1', 'user-2');

        expect(mockFriendRepository.findPending).toHaveBeenCalledWith('user-1', 'user-2');
        expect(mockFriendRepository.areFriends).toHaveBeenCalledWith('user-1', 'user-2');
        expect(mockFriendRepository.createRequest).toHaveBeenCalled();
        expect(mockEventBus.publish).toHaveBeenCalled();
    });

    it('should throw an error if a pending request already exists', async () => {
        mockFriendRepository.findPending.mockResolvedValue({} as FriendRequest);

        await expect(sendFriendRequestUseCase.execute('user-1', 'user-2')).rejects.toThrow('Ya existe una solicitud pendiente entre estos usuarios');
        expect(mockFriendRepository.createRequest).not.toHaveBeenCalled();
    });

    it('should throw an error if users are already friends', async () => {
        mockFriendRepository.areFriends.mockResolvedValue(true);

        await expect(sendFriendRequestUseCase.execute('user-1', 'user-2')).rejects.toThrow('Estos usuarios ya son amigos');
        expect(mockFriendRepository.createRequest).not.toHaveBeenCalled();
    });
});
