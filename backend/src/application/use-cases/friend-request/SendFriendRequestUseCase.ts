import { FriendRequest, FriendRequestStatus } from "domain/entities/FriendRequest";
import { FriendRepository } from "domain/repositories/FriendRepository";
import { inject, injectable } from "tsyringe";
import { v4 as uuidv4 } from 'uuid';
import { EventBusService } from "application/services/EventBusService";
import { NOTIFICATION_EVENTS } from "domain/events/NotificationEvents";

@injectable()
export class SendFriendRequestUseCase {
    constructor(
        @inject('FriendRepository') private friendRepository: FriendRepository,
        @inject(EventBusService) private readonly eventBus: EventBusService,
    ) { }

    async execute(senderId: string, receiverId: string): Promise<void> {
        const existingRequest = await this.friendRepository.findPending(senderId, receiverId);
        if (existingRequest) {
            throw new Error('Ya existe una solicitud pendiente entre estos usuarios');
        }

        const areAlreadyFriends = await this.friendRepository.areFriends(senderId, receiverId);
        if (areAlreadyFriends) {
            throw new Error('Estos usuarios ya son amigos');
        }

        const request = new FriendRequest({
            id: uuidv4(),
            senderId,
            receiverId,
            status: FriendRequestStatus.PENDING,
            createdAt: new Date(),
            updatedAt: new Date(),
        });

        await this.friendRepository.createRequest(request);
        await this.eventBus.publish(NOTIFICATION_EVENTS.FRIEND_REQUEST_SENT, {
            requestId: request.id,
            senderId,
            receiverId,
        });
    }
}
