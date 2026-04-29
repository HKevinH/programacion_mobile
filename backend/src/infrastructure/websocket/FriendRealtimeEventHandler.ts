import { inject, injectable } from "tsyringe";
import { EventBusService } from "application/services/EventBusService";
import {
  FriendRequestAcceptedEventPayload,
  FriendRequestSentEventPayload,
  NOTIFICATION_EVENTS,
} from "domain/events/NotificationEvents";
import { Logger } from "shared/logger/Logger";
import { SocketGateway } from "./SocketGateway";

@injectable()
export class FriendRealtimeEventHandler {
  constructor(
    @inject(EventBusService) private readonly eventBus: EventBusService,
    @inject("Logger") private readonly logger: Logger,
  ) {}

  register(): void {
    this.eventBus.subscribe(
      NOTIFICATION_EVENTS.FRIEND_REQUEST_SENT,
      async (payload) => {
        const event = payload as unknown as FriendRequestSentEventPayload;
        SocketGateway.emitFriendRequestSent({
          requestId: event.requestId,
          senderId: event.senderId,
          receiverId: event.receiverId,
        });
      },
    );

    this.eventBus.subscribe(
      NOTIFICATION_EVENTS.FRIEND_REQUEST_ACCEPTED,
      async (payload) => {
        const event = payload as unknown as FriendRequestAcceptedEventPayload;
        SocketGateway.emitFriendRequestAccepted({
          requestId: event.requestId,
          senderId: event.senderId,
          receiverId: event.receiverId,
        });
      },
    );

    this.logger.info("[FriendRealtime] Socket event subscriptions registered");
  }
}
