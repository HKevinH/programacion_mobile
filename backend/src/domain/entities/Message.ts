/**
 * @title Message Entity
 * @description Representa un mensaje entre dos usuarios que son amigos.
 */

export interface Message {
    id: string;
    senderId: string;
    receiverId: string;
    content: string;
    createdAt: Date;
    read: boolean;
    delivered?: boolean;
}

export function createMessage(
    data: Omit<Message, 'id' | 'createdAt' | 'read' | 'delivered'> & {
        id?: string;
        createdAt?: Date;
        read?: boolean;
        delivered?: boolean;
    },
): Message {
    return {
        id: data.id ?? '',
        senderId: data.senderId,
        receiverId: data.receiverId,
        content: data.content,
        createdAt: data.createdAt ?? new Date(),
        read: data.read ?? false,
        delivered: data.delivered ?? false,
    };
}
