import 'reflect-metadata';
import { SendMessageUseCase } from './SendMessageUseCase';
import { MessageRepository } from '../../../domain/repositories/MessageRepository';
import { FriendRepository } from '../../../domain/repositories/FriendRepository';
import { EventBusService } from '../../../application/services/EventBusService';
import { UserNotFriendError } from '../../../domain/errors/DomainErrors';
import { CreateMessageDTO } from '../../dto/MessageDTO';

describe('SendMessageUseCase', () => {
    let sendMessageUseCase: SendMessageUseCase;
    let mockMessageRepository: jest.Mocked<MessageRepository>;
    let mockFriendRepository: jest.Mocked<FriendRepository>;
    let mockEventBus: jest.Mocked<EventBusService>;

    const dto: CreateMessageDTO = {
        receiverId: 'user-2',
        content: 'Hello World!'
    };

    const savedMessage = {
        id: 'msg-123',
        senderId: 'user-1',
        receiverId: 'user-2',
        content: 'Hello World!',
        createdAt: new Date(),
        read: false
    };

    beforeEach(() => {
        mockMessageRepository = {
            sendMessage: jest.fn().mockResolvedValue(savedMessage),
            findMessagesBetweenUsers: jest.fn(),
            markAsRead: jest.fn(),
            getActiveChats: jest.fn(),
        } as any;

        mockFriendRepository = {
            areFriends: jest.fn().mockResolvedValue(true),
        } as any;

        mockEventBus = {
            publish: jest.fn().mockResolvedValue(undefined),
        } as any;

        sendMessageUseCase = new SendMessageUseCase(
            mockMessageRepository,
            mockFriendRepository,
            mockEventBus
        );
    });

    it('should send a message successfully', async () => {
        const result = await sendMessageUseCase.execute('user-1', dto);

        expect(mockFriendRepository.areFriends).toHaveBeenCalledWith('user-1', dto.receiverId);
        expect(mockMessageRepository.sendMessage).toHaveBeenCalledWith(expect.objectContaining({
            senderId: 'user-1',
            receiverId: 'user-2',
            content: 'Hello World!',
            read: false
        }));
        expect(mockEventBus.publish).toHaveBeenCalled();
        expect(result.id).toBe('msg-123');
        expect(result.content).toBe('Hello World!');
    });

    it('should throw an error if users are not friends', async () => {
        mockFriendRepository.areFriends.mockResolvedValue(false);

        await expect(sendMessageUseCase.execute('user-1', dto)).rejects.toThrow(UserNotFriendError);
        expect(mockMessageRepository.sendMessage).not.toHaveBeenCalled();
    });
});
