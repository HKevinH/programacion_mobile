import { inject, injectable } from "tsyringe";
import { EventBusService } from "application/services/EventBusService";
import { PushNotificationService } from "application/ports/PushNotificationService";
import {
  FriendRequestAcceptedEventPayload,
  FriendRequestSentEventPayload,
  MessageSentEventPayload,
  NOTIFICATION_EVENTS,
  SystemNotificationPublishedEventPayload,
} from "domain/events/NotificationEvents";
import { Logger } from "shared/logger/Logger";

@injectable()
export class PushNotificationEventHandler {
  constructor(
    @inject(EventBusService) private readonly eventBus: EventBusService,
    @inject("PushNotificationService")
    private readonly pushNotificationService: PushNotificationService,
    @inject("Logger") private readonly logger: Logger,
  ) {}

  register(): void {
    this.eventBus.subscribe(
      NOTIFICATION_EVENTS.FRIEND_REQUEST_SENT,
      async (payload) => {
        const event = payload as unknown as FriendRequestSentEventPayload;
        await this.pushNotificationService.sendToUser(event.receiverId, {
          title: "Nueva solicitud de amistad",
          body: "Recibiste una nueva solicitud de amistad",
          data: {
            type: NOTIFICATION_EVENTS.FRIEND_REQUEST_SENT,
            senderId: event.senderId,
            requestId: event.requestId,
            route: "/tabs/friends",
          },
        });
      },
    );

    this.eventBus.subscribe(
      NOTIFICATION_EVENTS.FRIEND_REQUEST_ACCEPTED,
      async (payload) => {
        const event = payload as unknown as FriendRequestAcceptedEventPayload;
        await this.pushNotificationService.sendToUser(event.senderId, {
          title: "Solicitud aceptada",
          body: "Tu solicitud de amistad fue aceptada",
          data: {
            type: NOTIFICATION_EVENTS.FRIEND_REQUEST_ACCEPTED,
            receiverId: event.receiverId,
            requestId: event.requestId,
            route: "/tabs/friends",
          },
        });
      },
    );

    this.eventBus.subscribe(NOTIFICATION_EVENTS.MESSAGE_SENT, async (payload) => {
      const event = payload as unknown as MessageSentEventPayload;
      const normalizedMessage = event.content?.trim() || "Te enviaron un mensaje";
      await this.pushNotificationService.sendToUser(event.receiverId, {
        title: "Nuevo mensaje",
        body: normalizedMessage.length > 120
          ? `${normalizedMessage.slice(0, 117)}...`
          : normalizedMessage,
        data: {
          type: NOTIFICATION_EVENTS.MESSAGE_SENT,
          senderId: event.senderId,
          messageId: event.messageId,
          route: `/tabs/chats/${event.senderId}`,
        },
      });
    });

    this.eventBus.subscribe(
      NOTIFICATION_EVENTS.SYSTEM_NOTIFICATION_PUBLISHED,
      async (payload) => {
        const event = payload as unknown as SystemNotificationPublishedEventPayload;

        if (!event.audienceUserIds || event.audienceUserIds.length === 0) {
          this.logger.warn("[PushHandler] System notification skipped: empty audience");
          return;
        }

        await Promise.all(
          event.audienceUserIds.map((userId) =>
            this.pushNotificationService.sendToUser(userId, {
              title: event.title,
              body: event.body,
              data: {
                type: NOTIFICATION_EVENTS.SYSTEM_NOTIFICATION_PUBLISHED,
                notificationId: event.notificationId,
                route: event.route ?? "/tabs/home",
              },
            }),
          ),
        );
      },
    );

    this.logger.info("[PushHandler] Notification event subscriptions registered");
  }
}
