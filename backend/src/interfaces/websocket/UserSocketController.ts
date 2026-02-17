import { Socket, Server } from 'socket.io';
import { injectable, inject } from 'tsyringe';
import { ConnectUserUseCase } from '../../application/use-cases/users/ConnectUser.usecase';
import { DisconnectUserUseCase } from '../../application/use-cases/users/DisconnectUser.usecase';
import { GetOnlineUsersUseCase } from '../../application/use-cases/users/GetOnlineUsers.usecase';
import { Logger } from '../../shared/logger/Logger';
import { ConnectUserDTO } from '../../application/dto/UserDTO';

/**
 * WebSocket Controller — adapta eventos de socket a llamadas de caso de uso.
 * @description El dominio no sabe que existen WebSockets.
 * @param {ConnectUserUseCase} connectUserUseCase - Caso de uso de conexión de usuario
 * @param {DisconnectUserUseCase} disconnectUserUseCase - Caso de uso de desconexión de usuario
 * @param {GetOnlineUsersUseCase} getOnlineUsersUseCase - Caso de uso de obtencion de usuarios en linea
 * @param {Logger} logger - Logger
 */
@injectable()
export class UserSocketController {
    constructor(
        @inject(ConnectUserUseCase) private readonly connectUserUseCase: ConnectUserUseCase,
        @inject(DisconnectUserUseCase) private readonly disconnectUserUseCase: DisconnectUserUseCase,
        @inject(GetOnlineUsersUseCase) private readonly getOnlineUsersUseCase: GetOnlineUsersUseCase,
        @inject('Logger') private readonly logger: Logger
    ) { }

    /**
     * @param {Socket} socket - Socket
     * @param {Server} io - Server
     */
    register(socket: Socket, io: Server): void {
        // -- User Connect --
        socket.on('user:connect', async (payload: ConnectUserDTO) => {
            try {
                const user = await this.connectUserUseCase.execute({
                    ...payload,
                    socketId: socket.id,
                });
                if (!user) {
                    throw new Error('User cannot be connected');
                }

                // Join a personal room
                socket.join(`user:${user.id}`);
                socket.data.userId = user.id;

                // Notify the connected client
                socket.emit('user:connected', { success: true, data: user });

                // Broadcast updated online users to everyone
                const onlineUsers = await this.getOnlineUsersUseCase.execute();
                io.emit('users:online', { data: onlineUsers });

                this.logger.info(`[WS] User connected via socket: ${user.fullName}`);
            } catch (error) {
                const message = error instanceof Error ? error.message : 'Unknown error';
                socket.emit('user:error', { event: 'user:connect', message });
                this.logger.error(`[WS] Error connecting user: ${message}`);
            }
        });

        // -- User Disconnect --
        socket.on('user:disconnect', async (payload: { userId: string }) => {
            try {
                const user = await this.disconnectUserUseCase.execute(payload.userId);

                socket.leave(`user:${user.id}`);
                socket.emit('user:disconnected', { success: true, data: user });

                // Broadcast updated online users
                const onlineUsers = await this.getOnlineUsersUseCase.execute();
                io.emit('users:online', { data: onlineUsers });

                this.logger.info(`[WS] User disconnected via socket: ${user.fullName}`);
            } catch (error) {
                const message = error instanceof Error ? error.message : 'Unknown error';
                socket.emit('user:error', { event: 'user:disconnect', message });
                this.logger.error(`[WS] Error disconnecting user: ${message}`);
            }
        });

        // -- Get Online Users --
        socket.on('users:get-online', async () => {
            try {
                const onlineUsers = await this.getOnlineUsersUseCase.execute();
                socket.emit('users:online', { data: onlineUsers });
            } catch (error) {
                const message = error instanceof Error ? error.message : 'Unknown error';
                socket.emit('user:error', { event: 'users:get-online', message });
            }
        });
    }
}
