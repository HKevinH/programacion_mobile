import 'reflect-metadata';
import { GetActiveChatsUseCase } from './GetActiveChatsUseCase';
import { MessageRepository } from '../../../domain/repositories/MessageRepository';

describe('GetActiveChatsUseCase', () => {
    let getActiveChatsUseCase: GetActiveChatsUseCase;
    let mockMessageRepo: jest.Mocked<MessageRepository>;

    const activeChats = [
        {
            chatId: 'chat-1',
            friendId: 'user-2',
            friendName: 'John Doe',
            friendPhotoUrl: null,
            lastMessage: {
                id: 'msg-1',
                senderId: 'user-2',
                receiverId: 'user-1',
                content: 'Hello!',
                createdAt: new Date().toISOString(),
                read: false
            },
            unreadCount: 2
        }
    ];

    beforeEach(() => {
        mockMessageRepo = {
            getActiveChats: jest.fn().mockResolvedValue(activeChats),
        } as any;

        getActiveChatsUseCase = new GetActiveChatsUseCase(mockMessageRepo);
    });

    it('should retrieve active chats successfully', async () => {
        const result = await getActiveChatsUseCase.execute('user-1');

        expect(mockMessageRepo.getActiveChats).toHaveBeenCalledWith('user-1');
        expect(result).toHaveLength(1);
        expect(result[0].friendId).toBe('user-2');
    });
});
