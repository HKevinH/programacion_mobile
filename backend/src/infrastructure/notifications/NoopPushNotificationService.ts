import {
  PushNotificationPayload,
  PushNotificationService,
} from "application/ports/PushNotificationService";

export class NoopPushNotificationService implements PushNotificationService {
  async sendToUser(_userId: string, _payload: PushNotificationPayload): Promise<void> {
    return;
  }
}
