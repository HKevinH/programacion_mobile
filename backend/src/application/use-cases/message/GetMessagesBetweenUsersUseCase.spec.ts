import 'reflect-metadata';
import { GetMessagesBetweenUsersUseCase } from './GetMessagesBetweenUsersUseCase';
import { MessageRepository } from '../../../domain/repositories/MessageRepository';
import { FriendRepository } from '../../../domain/repositories/FriendRepository';
import { UserNotFriendError } from '../../../domain/errors/DomainErrors';

describe('GetMessagesBetweenUsersUseCase', () => {
    let getMessagesBetweenUsersUseCase: GetMessagesBetweenUsersUseCase;
    let mockMessageRepository: jest.Mocked<MessageRepository>;
    let mockFriendRepository: jest.Mocked<FriendRepository>;

    const messages = [
        {
            id: 'msg-1',
            senderId: 'user-1',
            receiverId: 'user-2',
            content: 'Hello',
            createdAt: new Date(),
            read: true
        },
        {
            id: 'msg-2',
            senderId: 'user-2',
            receiverId: 'user-1',
            content: 'Hi',
            createdAt: new Date(),
            read: false
        }
    ];

    beforeEach(() => {
        mockMessageRepository = {
            getMessagesBetweenUsers: jest.fn().mockResolvedValue(messages),
            markConversationAsRead: jest.fn().mockResolvedValue(['msg-2']),
        } as any;

        mockFriendRepository = {
            areFriends: jest.fn().mockResolvedValue(true),
        } as any;

        getMessagesBetweenUsersUseCase = new GetMessagesBetweenUsersUseCase(
            mockMessageRepository,
            mockFriendRepository
        );
    });

    it('should retrieve messages successfully and mark unread as read', async () => {
        const result = await getMessagesBetweenUsersUseCase.execute('user-1', 'user-2');

        expect(mockFriendRepository.areFriends).toHaveBeenCalledWith('user-1', 'user-2');
        expect(mockMessageRepository.getMessagesBetweenUsers).toHaveBeenCalledWith('user-1', 'user-2');
        expect(mockMessageRepository.markConversationAsRead).toHaveBeenCalledWith('user-1', 'user-2', 'user-1');
        
        expect(result.messages).toHaveLength(2);
        expect(result.readMessageIds).toContain('msg-2');
        expect(result.messages[1].read).toBe(true); // Should be marked as read in the response
    });

    it('should throw an error if users are not friends', async () => {
        mockFriendRepository.areFriends.mockResolvedValue(false);

        await expect(getMessagesBetweenUsersUseCase.execute('user-1', 'user-2')).rejects.toThrow(UserNotFriendError);
        expect(mockMessageRepository.getMessagesBetweenUsers).not.toHaveBeenCalled();
    });
});
