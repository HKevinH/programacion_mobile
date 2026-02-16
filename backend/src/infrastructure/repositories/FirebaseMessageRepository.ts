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
        };
        // Estructura: messages/{conversationId}/messages/{messageId}
        const conversationId = this.getConversationId(message.senderId, message.receiverId);
        await this.db.collection(this.collection)
            .doc(conversationId)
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
            } as Message;
        });
    }

    async getMessagesForUser(userId: string): Promise<Message[]> {
        // Opcional: traer todos los mensajes donde userId es sender o receiver
        return [];
    }

    async getActiveChats(userId: string): Promise<any[]> {
        // Obtener todas las conversaciones donde participa userId
        const conversationsSnapshot = await this.db.collection(this.collection).get();
        const chats: any[] = [];
        for (const doc of conversationsSnapshot.docs) {
            const conversationId = doc.id;
            if (!conversationId.includes(userId)) continue;
            const messagesSnapshot = await this.db.collection(this.collection)
                .doc(conversationId)
                .collection('messages')
                .orderBy('createdAt', 'desc')
                .limit(1)
                .get();
            const lastMessageDoc = messagesSnapshot.docs[0];
            const lastMessage = lastMessageDoc ? lastMessageDoc.data() : null;
            // Contar mensajes no leídos
            const unreadSnapshot = await this.db.collection(this.collection)
                .doc(conversationId)
                .collection('messages')
                .where('receiverId', '==', userId)
                .where('read', '==', false)
                .get();
            const unreadCount = unreadSnapshot.size;
            // Info del otro usuario
            const ids = conversationId.split('_');
            const friendId = ids.find(id => id !== userId);
            let friendName = '';
            let friendPhotoUrl = null;
            if (this.userRepo && typeof this.userRepo.findById === 'function') {
                const friend = await this.userRepo.findById(friendId);
                if (friend) {
                    friendName = friend.fullName || `${friend.firstName} ${friend.lastName}`;
                    friendPhotoUrl = friend.photoUrl || null;
                }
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
        // Opcional: actualizar campo 'read' en el mensaje
    }

    private getConversationId(userA: string, userB: string): string {
        return [userA, userB].sort().join('_');
    }
}
