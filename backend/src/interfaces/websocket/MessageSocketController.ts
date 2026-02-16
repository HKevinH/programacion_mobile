import { Socket, Server } from 'socket.io';
import { injectable, inject } from 'tsyringe';
import { SendMessageUseCase } from '../../application/use-cases/message/SendMessageUseCase';
import { Logger } from '../../shared/logger/Logger';
import { CreateMessageDTO } from '../../application/dto/MessageDTO';

@injectable()
export class MessageSocketController {
    constructor(
        @inject(SendMessageUseCase) private readonly sendMessageUseCase: SendMessageUseCase,
        @inject('Logger') private readonly logger: Logger
    ) {}

    register(socket: Socket, io: Server): void {
        socket.on('message:send', async (payload: CreateMessageDTO, callback) => {
            try {
                const senderId = socket.data.userId;
                const message = await this.sendMessageUseCase.execute(senderId, payload);
                // Emitir al destinatario en tiempo real
                io.to(`user:${payload.receiverId}`).emit('message:receive', message);
                // Confirmar al emisor
                callback?.({ success: true, data: message });
            } catch (error: any) {
                this.logger.error(`[WebSocket] Error al enviar mensaje: ${error.message}`);
                callback?.({ success: false, error: error.message });
            }
        });
    }
}
