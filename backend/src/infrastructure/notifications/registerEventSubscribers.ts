import { container } from "tsyringe";
import { PushNotificationEventHandler } from "application/handlers/PushNotificationEventHandler";

export function registerEventSubscribers(): void {
  const pushHandler = container.resolve(PushNotificationEventHandler);
  pushHandler.register();
}
