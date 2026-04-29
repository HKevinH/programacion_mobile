import { inject, injectable } from "tsyringe";
import { MessageRepository } from "domain/repositories/MessageRepository";
import { FriendRepository } from "domain/repositories/FriendRepository";
import { MessageResponseDTO, MessageListResponseDTO } from "../../dto/MessageDTO";
import { UserNotFriendError } from "domain/errors/DomainErrors";

@injectable()
export class GetMessagesBetweenUsersUseCase {
    constructor(
        @inject("MessageRepository") private readonly messageRepository: MessageRepository,
        @inject("FriendRepository") private readonly friendRepository: FriendRepository
    ) { }

    async execute(userA: string, userB: string): Promise<MessageListResponseDTO> {
        const areFriends = await this.friendRepository.areFriends(userA, userB);
        if (!areFriends) {
            throw new UserNotFriendError(userB);
        }
        const messages = await this.messageRepository.getMessagesBetweenUsers(userA, userB);

        let readMessageIds: string[] = [];
        const unreadForCurrentUser = messages.filter(
            (message) => message.receiverId === userA && !message.read
        );
        if (unreadForCurrentUser.length > 0) {
            readMessageIds = await this.messageRepository.markConversationAsRead(userA, userB, userA);
        }

        return {
            messages: messages.map(m => ({
                id: m.id,
                senderId: m.senderId,
                receiverId: m.receiverId,
                content: m.content,
                createdAt: m.createdAt.toISOString(),
                read: m.receiverId === userA ? true : m.read,
                delivered: m.receiverId === userA ? true : !!m.delivered,
            })),
            readMessageIds,
        };
    }
}
