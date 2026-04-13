import { Socket, Server } from 'socket.io';
import { injectable, inject } from 'tsyringe';
import { SendMessageUseCase } from '../../application/use-cases/message/SendMessageUseCase';
import { Logger } from '../../shared/logger/Logger';
import { CreateMessageDTO } from '../../application/dto/MessageDTO';
import { UserNotAuthorized, ValidationError } from '../../domain/errors/DomainErrors';
import { MessageRepository } from '../../domain/repositories/MessageRepository';
import {
    ConversationRoomPayload,
    getConversationRoom,
    getUserRoom,
    MarkReadPayload,
    MessageCreatedPayload,
    SOCKET_EVENTS,
    TypingPayload,
} from './events';
import { createMessageSchema } from '../../application/schemas/message.schema';
import { SocketGateway } from '../../infrastructure/websocket/SocketGateway';

@injectable()
export class MessageSocketController {
    constructor(
        @inject(SendMessageUseCase) private readonly sendMessageUseCase: SendMessageUseCase,
        @inject('MessageRepository') private readonly messageRepository: MessageRepository,
        @inject('Logger') private readonly logger: Logger
    ) {}

    register(socket: Socket, io: Server): void {
        socket.on(SOCKET_EVENTS.CONVERSATION_JOIN, (payload: ConversationRoomPayload) => {
            const userId = socket.data.userId as string | undefined;
            if (!userId || !payload?.peerId) return;
            socket.join(getConversationRoom(userId, payload.peerId));
        });

        socket.on(SOCKET_EVENTS.CONVERSATION_LEAVE, (payload: ConversationRoomPayload) => {
            const userId = socket.data.userId as string | undefined;
            if (!userId || !payload?.peerId) return;
            socket.leave(getConversationRoom(userId, payload.peerId));
        });

        socket.on(SOCKET_EVENTS.TYPING_START, (payload: TypingPayload) => {
            const userId = socket.data.userId as string | undefined;
            if (!userId || !payload?.peerId) return;
            SocketGateway.emitTyping({
                userId,
                peerId: payload.peerId,
                isTyping: true,
            });
        });

        socket.on(SOCKET_EVENTS.TYPING_STOP, (payload: TypingPayload) => {
            const userId = socket.data.userId as string | undefined;
            if (!userId || !payload?.peerId) return;
            SocketGateway.emitTyping({
                userId,
                peerId: payload.peerId,
                isTyping: false,
            });
        });

        socket.on(SOCKET_EVENTS.MESSAGE_SEND, async (payload: CreateMessageDTO, callback) => {
            try {
                const senderId = socket.data.userId as string | undefined;
                if (!senderId) {
                    throw new UserNotAuthorized('socket');
                }

                const validation = createMessageSchema.safeParse(payload);
                if (!validation.success) {
                    throw new ValidationError(
                        'Validation failed',
                        validation.error.issues.map((issue) => ({
                            field: issue.path.join('.'),
                            message: issue.message,
                            code: issue.code,
                        }))
                    );
                }

                const message = await this.sendMessageUseCase.execute(senderId, payload);
                const eventPayload: MessageCreatedPayload = { data: message };
                SocketGateway.emitMessageCreated(senderId, payload.receiverId, eventPayload);

                const receiverSockets = await io.in(getUserRoom(payload.receiverId)).fetchSockets();
                const isDelivered = receiverSockets.length > 0;
                if (isDelivered) {
                    await this.messageRepository.markAsDelivered(senderId, payload.receiverId, message.id);
                    message.delivered = true;
                    SocketGateway.emitMessagesDelivered({
                        senderId,
                        receiverId: payload.receiverId,
                        messageIds: [message.id],
                    });
                }

                callback?.({
                    success: true,
                    event: message.delivered ? SOCKET_EVENTS.MESSAGE_DELIVERED : SOCKET_EVENTS.MESSAGE_CREATED,
                    data: message,
                });
            } catch (error) {
                const message = error instanceof Error ? error.message : 'Unknown error';
                this.logger.error(`[WebSocket] Error al enviar mensaje: ${message}`);
                callback?.({ success: false, error: message });
            }
        });

        socket.on(SOCKET_EVENTS.MESSAGE_MARK_READ, async (payload: MarkReadPayload, callback) => {
            try {
                const readerId = socket.data.userId as string | undefined;
                if (!readerId) {
                    throw new UserNotAuthorized('socket');
                }
                if (!payload?.peerId) {
                    throw new ValidationError('Validation failed', [
                        { field: 'peerId', message: 'Required', code: 'custom' },
                    ]);
                }

                const readMessageIds = await this.messageRepository.markConversationAsRead(
                    readerId,
                    payload.peerId,
                    readerId
                );

                if (readMessageIds.length > 0) {
                    SocketGateway.emitMessagesRead({
                        readerId,
                        peerId: payload.peerId,
                        messageIds: readMessageIds,
                    });
                }

                callback?.({ success: true, data: { messageIds: readMessageIds } });
            } catch (error) {
                const message = error instanceof Error ? error.message : 'Unknown error';
                this.logger.error(`[WebSocket] Error al marcar mensajes como leídos: ${message}`);
                callback?.({ success: false, error: message });
            }
        });
    }
}
