import { container } from "tsyringe";
import { PushNotificationEventHandler } from "application/handlers/PushNotificationEventHandler";
import { FriendRealtimeEventHandler } from "../websocket/FriendRealtimeEventHandler";

export function registerEventSubscribers(): void {
  const pushHandler = container.resolve(PushNotificationEventHandler);
  const friendRealtimeHandler = container.resolve(FriendRealtimeEventHandler);
  pushHandler.register();
  friendRealtimeHandler.register();
}
