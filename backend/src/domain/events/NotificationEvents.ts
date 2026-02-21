export const NOTIFICATION_EVENTS = {
  FRIEND_REQUEST_SENT: "friend.request.sent",
  FRIEND_REQUEST_ACCEPTED: "friend.request.accepted",
  MESSAGE_SENT: "message.sent",
  SYSTEM_NOTIFICATION_PUBLISHED: "system.notification.published",
} as const;

export type NotificationEventName =
  (typeof NOTIFICATION_EVENTS)[keyof typeof NOTIFICATION_EVENTS];

export interface FriendRequestSentEventPayload {
  requestId: string;
  senderId: string;
  receiverId: string;
}

export interface FriendRequestAcceptedEventPayload {
  requestId: string;
  senderId: string;
  receiverId: string;
}

export interface MessageSentEventPayload {
  messageId: string;
  senderId: string;
  receiverId: string;
  content: string;
  createdAt: string;
}

export interface SystemNotificationPublishedEventPayload {
  notificationId: string;
  title: string;
  body: string;
  route?: string;
  audienceUserIds?: string[];
}
