import { Server } from "socket.io";
import {
  FriendRequestSocketPayload,
  getConversationRoom,
  getGroupRoom,
  getUserRoom,
  MessageCreatedPayload,
  MessageDeliveredPayload,
  MessageReadPayload,
  SOCKET_EVENTS,
  TypingEventPayload,
} from "../../interfaces/websocket/events";

export class SocketGateway {
  private static io: Server | null = null;

  static setIO(io: Server): void {
    this.io = io;
  }

  static emitMessageCreated(
    senderId: string,
    receiverId: string,
    payload: MessageCreatedPayload,
  ): void {
    if (!this.io) return;

    this.io.to(getUserRoom(senderId)).emit(SOCKET_EVENTS.MESSAGE_CREATED, payload);
    this.io
      .to(getUserRoom(receiverId))
      .emit(SOCKET_EVENTS.MESSAGE_CREATED, payload);
    this.io
      .to(getConversationRoom(senderId, receiverId))
      .emit(SOCKET_EVENTS.MESSAGE_CREATED, payload);
  }

  static emitMessagesRead(payload: MessageReadPayload): void {
    if (!this.io) return;

    this.io
      .to(getUserRoom(payload.readerId))
      .emit(SOCKET_EVENTS.MESSAGE_READ, payload);
    this.io
      .to(getUserRoom(payload.peerId))
      .emit(SOCKET_EVENTS.MESSAGE_READ, payload);
    this.io
      .to(getConversationRoom(payload.readerId, payload.peerId))
      .emit(SOCKET_EVENTS.MESSAGE_READ, payload);
  }

  static emitTyping(payload: TypingEventPayload): void {
    if (!this.io) return;

    this.io.to(getUserRoom(payload.peerId)).emit(
      payload.isTyping ? SOCKET_EVENTS.TYPING_START : SOCKET_EVENTS.TYPING_STOP,
      payload
    );
    this.io
      .to(getConversationRoom(payload.userId, payload.peerId))
      .emit(
        payload.isTyping ? SOCKET_EVENTS.TYPING_START : SOCKET_EVENTS.TYPING_STOP,
        payload
      );
  }

  static emitMessagesDelivered(payload: MessageDeliveredPayload): void {
    if (!this.io) return;

    this.io
      .to(getUserRoom(payload.senderId))
      .emit(SOCKET_EVENTS.MESSAGE_DELIVERED, payload);
    this.io
      .to(getConversationRoom(payload.senderId, payload.receiverId))
      .emit(SOCKET_EVENTS.MESSAGE_DELIVERED, payload);
  }

  static emitFriendRequestSent(payload: FriendRequestSocketPayload): void {
    if (!this.io) return;

    this.io
      .to(getUserRoom(payload.receiverId))
      .emit(SOCKET_EVENTS.FRIEND_REQUEST_SENT, payload);
  }

  static emitFriendRequestAccepted(payload: FriendRequestSocketPayload): void {
    if (!this.io) return;

    this.io
      .to(getUserRoom(payload.senderId))
      .emit(SOCKET_EVENTS.FRIEND_REQUEST_ACCEPTED, payload);
  }

  static emitGroupMessage(groupId: string, message: unknown): void {
    if (!this.io) return;
    this.io.to(getGroupRoom(groupId)).emit(SOCKET_EVENTS.GROUP_MESSAGE_CREATED, message);
  }
}
