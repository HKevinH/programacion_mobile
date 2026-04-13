/**
 * DTO para crear un mensaje
 */
export interface CreateMessageDTO {
    receiverId: string;
    content: string;
}

/**
 * DTO para la respuesta de un mensaje
 */
export interface MessageResponseDTO {
    id: string;
    senderId: string;
    receiverId: string;
    content: string;
    createdAt: string;
    read: boolean;
    delivered?: boolean;
}

/**
 * DTO para la respuesta de lista de mensajes
 */
export interface MessageListResponseDTO {
    messages: MessageResponseDTO[];
    readMessageIds?: string[];
}
