export interface PushNotificationPayload {
  title: string;
  body: string;
  data?: Record<string, string>;
}

export interface PushNotificationService {
  sendToUser(userId: string, payload: PushNotificationPayload): Promise<void>;
}
