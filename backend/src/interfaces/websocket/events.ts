import { MessageResponseDTO } from "../../application/dto/MessageDTO";

export const SOCKET_EVENTS = {
  MESSAGE_SEND: "message:send",
  MESSAGE_MARK_READ: "message:mark-read",
  MESSAGE_CREATED: "message:created",
  MESSAGE_DELIVERED: "message:delivered",
  MESSAGE_READ: "message:read",
  TYPING_START: "typing:start",
  TYPING_STOP: "typing:stop",
  CONVERSATION_JOIN: "conversation:join",
  CONVERSATION_LEAVE: "conversation:leave",
  FRIEND_REQUEST_SENT: "friend:request:sent",
  FRIEND_REQUEST_ACCEPTED: "friend:request:accepted",
} as const;

export interface ConversationRoomPayload {
  peerId: string;
}

export function getUserRoom(userId: string): string {
  return `user:${userId}`;
}

export function getConversationRoom(userA: string, userB: string): string {
  return `conversation:${[userA, userB].sort().join("_")}`;
}

export interface MessageCreatedPayload {
  data: MessageResponseDTO;
}

export interface MessageReadPayload {
  readerId: string;
  peerId: string;
  messageIds: string[];
}

export interface MessageDeliveredPayload {
  senderId: string;
  receiverId: string;
  messageIds: string[];
}

export interface TypingPayload {
  peerId: string;
}

export interface MarkReadPayload {
  peerId: string;
}

export interface TypingEventPayload {
  userId: string;
  peerId: string;
  isTyping: boolean;
}

export interface FriendRequestSocketPayload {
  requestId: string;
  senderId: string;
  receiverId: string;
}
