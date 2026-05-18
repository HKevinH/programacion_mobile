import { Socket, Server } from 'socket.io';
import * as admin from 'firebase-admin';
import { v4 as uuidv4 } from 'uuid';
import { SOCKET_EVENTS, getGroupRoom } from './events';
import { FirebaseInitializer } from '../../infrastructure/config/firebase';

export class GroupMessageSocketController {
  register(socket: Socket, io: Server): void {
    socket.on(SOCKET_EVENTS.GROUP_CHAT_JOIN, (payload: { groupId: string }) => {
      const userId = socket.data.userId as string | undefined;
      if (!userId || !payload?.groupId) return;
      socket.join(getGroupRoom(payload.groupId));
    });

    socket.on(SOCKET_EVENTS.GROUP_CHAT_LEAVE, (payload: { groupId: string }) => {
      const userId = socket.data.userId as string | undefined;
      if (!userId || !payload?.groupId) return;
      socket.leave(getGroupRoom(payload.groupId));
    });

    socket.on(SOCKET_EVENTS.GROUP_MESSAGE_SEND, async (payload: { groupId: string; content: string }, callback) => {
      try {
        const senderId = socket.data.userId as string | undefined;
        if (!senderId) {
          callback?.({ success: false, error: 'Unauthorized' });
          return;
        }
        if (!payload?.groupId || !payload?.content?.trim()) {
          callback?.({ success: false, error: 'groupId and content are required' });
          return;
        }

        const firestore = FirebaseInitializer.getFirestore();
        const messageId = uuidv4();
        const now = new Date();

        // Get sender info
        const userDoc = await firestore.collection('users').doc(senderId).get();
        const userData = userDoc.data();

        const message = {
          id: messageId,
          groupId: payload.groupId,
          senderId,
          senderName: userData?.displayName ?? userData?.fullName ?? 'Usuario',
          senderImageUrl: userData?.profileImageUrl ?? null,
          content: payload.content.trim(),
          createdAt: admin.firestore.Timestamp.fromDate(now),
        };

        await firestore.collection('groupMessages').doc(messageId).set(message);

        // Update group document with last message metadata for the chat list
        await firestore.collection('groups').doc(payload.groupId).update({
          lastMessage: {
            content: payload.content.trim(),
            senderName: message.senderName,
            senderId: senderId,
            createdAt: admin.firestore.Timestamp.fromDate(now),
          },
          lastMessageAt: admin.firestore.Timestamp.fromDate(now),
        }).catch(() => {}); // silent if group doc doesn't exist yet

        const responseMessage = { ...message, createdAt: now };

        io.to(getGroupRoom(payload.groupId)).emit(SOCKET_EVENTS.GROUP_MESSAGE_CREATED, responseMessage);
        callback?.({ success: true, data: responseMessage });
      } catch (error) {
        const msg = error instanceof Error ? error.message : 'Unknown error';
        callback?.({ success: false, error: msg });
      }
    });
  }
}
