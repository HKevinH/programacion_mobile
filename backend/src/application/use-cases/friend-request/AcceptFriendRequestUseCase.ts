import { FriendRepository } from "domain/repositories/FriendRepository";
import { inject, injectable } from "tsyringe";
import { EventBusService } from "application/services/EventBusService";
import { NOTIFICATION_EVENTS } from "domain/events/NotificationEvents";

@injectable()
export class AcceptFriendRequestUseCase {
    constructor(
        @inject('FriendRepository') private friendRepository: FriendRepository,
        @inject(EventBusService) private readonly eventBus: EventBusService,
    ) { }

    async execute(requestId: string, receiverId: string): Promise<void> {
        const request = await this.friendRepository.findById(requestId);
        if (!request) {
            throw new Error('Solicitud de amistad no encontrada');
        }
        if (request.receiverId !== receiverId) {
            throw new Error('No tienes permiso para aceptar esta solicitud');
        }
        request.accept();
        await this.friendRepository.updateStatus(request);
        await this.eventBus.publish(NOTIFICATION_EVENTS.FRIEND_REQUEST_ACCEPTED, {
            requestId: request.id,
            senderId: request.senderId,
            receiverId,
        });
    }
}
