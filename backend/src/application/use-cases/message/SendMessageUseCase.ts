import { inject, injectable } from "tsyringe";
import { MessageRepository } from "domain/repositories/MessageRepository";
import { FriendRepository } from "domain/repositories/FriendRepository";
import { Message } from "domain/entities/Message";
import { CreateMessageDTO, MessageResponseDTO } from "../../dto/MessageDTO";
import { UserNotFriendError } from "domain/errors/DomainErrors";
import { EventBusService } from "application/services/EventBusService";
import { NOTIFICATION_EVENTS } from "domain/events/NotificationEvents";

@injectable()
export class SendMessageUseCase {
    constructor(
        @inject("MessageRepository") private readonly messageRepository: MessageRepository,
        @inject("FriendRepository") private readonly friendRepository: FriendRepository,
        @inject(EventBusService) private readonly eventBus: EventBusService
    ) { }

    async execute(senderId: string, dto: CreateMessageDTO): Promise<MessageResponseDTO> {
        const normalizedContent = dto.content.trim();
        const areFriends = await this.friendRepository.areFriends(senderId, dto.receiverId);
        if (!areFriends) {
            throw new UserNotFriendError(dto.receiverId);
        }
        const message: Message = {
            id: '',
            senderId,
            receiverId: dto.receiverId,
            content: normalizedContent,
            createdAt: new Date(),
            read: false,
            delivered: false,
        };
        const saved = await this.messageRepository.sendMessage(message);
        await this.eventBus.publish(NOTIFICATION_EVENTS.MESSAGE_SENT, {
            messageId: saved.id,
            senderId: saved.senderId,
            receiverId: saved.receiverId,
            content: saved.content,
            createdAt: saved.createdAt.toISOString(),
        });

        return {
            id: saved.id,
            senderId: saved.senderId,
            receiverId: saved.receiverId,
            content: saved.content,
            createdAt: saved.createdAt.toISOString(),
            read: saved.read,
            delivered: saved.delivered ?? false,
        };
    }
}
