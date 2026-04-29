import { MessageRepository } from "../../domain/repositories/MessageRepository";
import { Message } from "../../domain/entities/Message";
import { injectable } from "tsyringe";
import { FirebaseInitializer } from "../config/firebase";
import { v4 as uuidv4 } from "uuid";

@injectable()
export class FirebaseMessageRepository implements MessageRepository {
    private readonly collection = 'messages';
    private readonly db;
    private readonly userRepo;

    constructor(userRepo?: any) {
        this.db = FirebaseInitializer.getFirestore();
        // userRepo is injected for friend info
        this.userRepo = userRepo;
    }

    async sendMessage(message: Message): Promise<Message> {
        const id = uuidv4();
        const doc = {
            ...message,
            id,
            createdAt: new Date(),
            delivered: message.delivered ?? false,
        };
        // Estructura: messages/{conversationId}/messages/{messageId}
        const conversationId = this.getConversationId(message.senderId, message.receiverId);
        const conversationRef = this.db.collection(this.collection).doc(conversationId);

        // Asegura documento padre de conversación para listar chats activos.
        await conversationRef.set(
            {
                id: conversationId,
                participants: [message.senderId, message.receiverId],
                updatedAt: doc.createdAt.toISOString(),
                lastMessage: {
                    id,
                    senderId: message.senderId,
                    receiverId: message.receiverId,
                    content: message.content,
                    createdAt: doc.createdAt.toISOString(),
                    read: false,
                    delivered: false,
                },
            },
            { merge: true }
        );

        await conversationRef
            .collection('messages')
            .doc(id)
            .set({ ...doc, createdAt: doc.createdAt.toISOString() });
        return { ...doc };
    }

    async getMessagesBetweenUsers(userA: string, userB: string): Promise<Message[]> {
        const conversationId = this.getConversationId(userA, userB);
        const snapshot = await this.db.collection(this.collection)
            .doc(conversationId)
            .collection('messages')
            .orderBy('createdAt', 'asc')
            .get();
        return snapshot.docs.map(doc => {
            const data = doc.data();
            return {
                ...data,
                createdAt: new Date(data.createdAt),
                delivered: !!data.delivered,
            } as Message;
        });
    }

    async getMessagesForUser(userId: string): Promise<Message[]> {
        // Opcional: traer todos los mensajes donde userId es sender o receiver
        return [];
    }

    async getActiveChats(userId: string): Promise<any[]> {
        // Retrocompatible: trae conversaciones nuevas y legacy.
        const conversationsSnapshot = await this.db.collection(this.collection).get();
        const chats: any[] = [];
        for (const doc of conversationsSnapshot.docs) {
            const conversationId = doc.id;
            const conversationData = doc.data() ?? {};
            const storedParticipants = Array.isArray(conversationData.participants)
                ? conversationData.participants.filter((id: unknown) => typeof id === 'string')
                : [];

            const messagesSnapshot = await this.db.collection(this.collection)
                .doc(conversationId)
                .collection('messages')
                .orderBy('createdAt', 'desc')
                .limit(1)
                .get();
            const lastMessageDoc = messagesSnapshot.docs[0];
            const lastMessage = lastMessageDoc ? lastMessageDoc.data() : null;
            if (!lastMessage) continue;

            const inferredParticipants = [
                lastMessage.senderId,
                lastMessage.receiverId,
            ].filter((id): id is string => typeof id === 'string' && id.length > 0);

            const conversationIds = conversationId.split('_');
            const hasUserByParticipants = storedParticipants.includes(userId);
            const hasUserByLastMessage = inferredParticipants.includes(userId);
            const hasUserByConversationId = conversationIds.includes(userId);
            if (!hasUserByParticipants && !hasUserByLastMessage && !hasUserByConversationId) {
                continue;
            }

            const friendId =
                lastMessage.senderId === userId
                    ? lastMessage.receiverId
                    : lastMessage.senderId;
            if (!friendId) continue;

            // Contar mensajes no leídos
            const unreadSnapshot = await this.db.collection(this.collection)
                .doc(conversationId)
                .collection('messages')
                .where('receiverId', '==', userId)
                .where('read', '==', false)
                .get();
            const unreadCount = unreadSnapshot.size;
            // Info del otro usuario
            let friendName = '';
            let friendPhotoUrl = null;
            if (this.userRepo && typeof this.userRepo.findById === 'function') {
                const friend = await this.userRepo.findById(friendId);
                if (friend) {
                    friendName = friend.fullName || `${friend.firstName} ${friend.lastName}`;
                    friendPhotoUrl = friend.profileImageUrl || friend.photoUrl || null;
                }
            }

            // Auto-reparar metadata de conversaciones legacy.
            const shouldBackfillParticipants =
                storedParticipants.length === 0 ||
                !storedParticipants.includes(lastMessage.senderId) ||
                !storedParticipants.includes(lastMessage.receiverId);
            const shouldBackfillLastMessage =
                !conversationData.lastMessage ||
                conversationData.lastMessage?.id !== lastMessage.id;
            if (shouldBackfillParticipants || shouldBackfillLastMessage) {
                await this.db.collection(this.collection).doc(conversationId).set(
                    {
                        participants: Array.from(
                            new Set([...storedParticipants, ...inferredParticipants])
                        ),
                        updatedAt: lastMessage.createdAt,
                        lastMessage,
                    },
                    { merge: true }
                );
            }

            chats.push({
                chatId: conversationId,
                friendId,
                friendName,
                friendPhotoUrl,
                lastMessage,
                unreadCount,
            });
        }
        // Ordenar por fecha del último mensaje
        return chats.sort((a, b) => {
            if (!a.lastMessage || !b.lastMessage) return 0;
            return new Date(b.lastMessage.createdAt).getTime() - new Date(a.lastMessage.createdAt).getTime();
        });
    }

    async markAsRead(messageId: string, userId: string): Promise<void> {
        // Mantener compatibilidad del contrato actual.
        // El flujo principal de lectura usa markConversationAsRead para evitar collectionGroup/index.
        if (!messageId || !userId) return;
    }

    async markConversationAsRead(userA: string, userB: string, userId: string): Promise<string[]> {
        const conversationId = this.getConversationId(userA, userB);
        const unreadSnapshot = await this.db.collection(this.collection)
            .doc(conversationId)
            .collection('messages')
            .where('receiverId', '==', userId)
            .where('read', '==', false)
            .get();

        if (unreadSnapshot.empty) return [];

        const batch = this.db.batch();
        const updatedIds: string[] = [];
        unreadSnapshot.docs.forEach((doc) => {
            batch.update(doc.ref, { read: true, delivered: true });
            const data = doc.data();
            if (typeof data.id === 'string') {
                updatedIds.push(data.id);
            } else {
                updatedIds.push(doc.id);
            }
        });
        await batch.commit();
        await this.syncConversationLastMessage(userA, userB);
        return updatedIds;
    }

    async markAsDelivered(senderId: string, receiverId: string, messageId: string): Promise<boolean> {
        const conversationId = this.getConversationId(senderId, receiverId);
        const messageRef = this.db.collection(this.collection)
            .doc(conversationId)
            .collection('messages')
            .doc(messageId);

        const snapshot = await messageRef.get();
        if (!snapshot.exists) return false;

        await messageRef.set({ delivered: true }, { merge: true });
        await this.syncConversationLastMessage(senderId, receiverId);
        return true;
    }

    private async syncConversationLastMessage(userA: string, userB: string): Promise<void> {
        const conversationId = this.getConversationId(userA, userB);
        const latestSnapshot = await this.db.collection(this.collection)
            .doc(conversationId)
            .collection('messages')
            .orderBy('createdAt', 'desc')
            .limit(1)
            .get();

        const latestDoc = latestSnapshot.docs[0];
        if (!latestDoc) return;

        await this.db.collection(this.collection).doc(conversationId).set(
            {
                updatedAt: latestDoc.data().createdAt,
                lastMessage: latestDoc.data(),
            },
            { merge: true },
        );
    }

    private getConversationId(userA: string, userB: string): string {
        return [userA, userB].sort().join('_');
    }
}
