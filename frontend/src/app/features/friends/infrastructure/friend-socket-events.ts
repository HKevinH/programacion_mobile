export const FRIEND_SOCKET_EVENTS = {
  FRIEND_REQUEST_SENT: 'friend:request:sent',
  FRIEND_REQUEST_ACCEPTED: 'friend:request:accepted',
} as const;

export interface FriendRequestSocketPayload {
  requestId: string;
  senderId: string;
  receiverId: string;
}
