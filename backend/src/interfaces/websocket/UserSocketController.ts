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
 */
@injectable()
export class UserSocketController {
    constructor(
        @inject(ConnectUserUseCase) private readonly connectUserUseCase: ConnectUserUseCase,
        @inject(DisconnectUserUseCase) private readonly disconnectUserUseCase: DisconnectUserUseCase,
        @inject(GetOnlineUsersUseCase) private readonly getOnlineUsersUseCase: GetOnlineUsersUseCase,
        @inject('Logger') private readonly logger: Logger
    ) { }

    register(socket: Socket, io: Server): void {
        // Presence must follow the real socket lifecycle, not only explicit client events.
        void this.connectAuthenticatedSocketUser(socket, io, 'native-connect');

        socket.on('user:connect', async (payload: ConnectUserDTO) => {
            try {
                const user = await this.connectUserUseCase.execute({
                    ...payload,
                    socketId: socket.id,
                });
                if (!user) {
                    throw new Error('User cannot be connected');
                }

                socket.join(`user:${user.id}`);
                socket.data.userId = user.id;

                socket.emit('user:connected', { success: true, data: user });
                await this.broadcastOnlineUsers(io);

                this.logger.info(`[WS] User connected via socket event: ${user.fullName}`);
            } catch (error) {
                const message = error instanceof Error ? error.message : 'Unknown error';
                socket.emit('user:error', { event: 'user:connect', message });
                this.logger.error(`[WS] Error connecting user: ${message}`);
            }
        });

        socket.on('user:disconnect', async (payload?: { userId?: string }) => {
            try {
                const targetUserId = payload?.userId ?? (socket.data.userId as string | undefined);
                if (!targetUserId) {
                    socket.emit('user:error', { event: 'user:disconnect', message: 'Missing userId' });
                    return;
                }

                // Preserve compatibility: acknowledge intent, then rely on native socket disconnect
                // for the authoritative presence transition and lastSeen update.
                socket.emit('user:disconnected', { success: true, data: { id: targetUserId } });
                socket.disconnect(true);
            } catch (error) {
                const message = error instanceof Error ? error.message : 'Unknown error';
                socket.emit('user:error', { event: 'user:disconnect', message });
                this.logger.error(`[WS] Error disconnecting user socket: ${message}`);
            }
        });

        socket.on('users:get-online', async () => {
            try {
                const onlineUsers = await this.getOnlineUsersUseCase.execute();
                socket.emit('users:online', { data: onlineUsers });
            } catch (error) {
                const message = error instanceof Error ? error.message : 'Unknown error';
                socket.emit('user:error', { event: 'users:get-online', message });
            }
        });

        socket.on('disconnect', (reason: string) => {
            void this.handleSocketDisconnect(socket, io, reason);
        });
    }

    private async connectAuthenticatedSocketUser(socket: Socket, io: Server, source: string): Promise<void> {
        const userId = typeof socket.data.userId === 'string' ? socket.data.userId : undefined;
        const email = typeof socket.data.userEmail === 'string' ? socket.data.userEmail : undefined;

        if (!userId || !email) {
            return;
        }

        try {
            const user = await this.connectUserUseCase.execute({ email, socketId: socket.id });
            if (!user) {
                this.logger.warn(`[WS] Authenticated socket user not found for email ${email}`);
                return;
            }

            socket.join(`user:${userId}`);
            socket.data.userId = userId;

            socket.emit('user:connected', { success: true, data: user });
            await this.broadcastOnlineUsers(io);
            this.logger.info(`[WS] Presence online (${source}) for user: ${userId}`);
        } catch (error) {
            const message = error instanceof Error ? error.message : 'Unknown error';
            this.logger.error(`[WS] Error marking user online (${source}): ${message}`);
            socket.emit('user:error', { event: 'user:connect', message });
        }
    }

    private async handleSocketDisconnect(socket: Socket, io: Server, reason: string): Promise<void> {
        const userId = typeof socket.data.userId === 'string' ? socket.data.userId : undefined;
        if (!userId) {
            return;
        }

        try {
            const hasOtherSockets = this.hasOtherActiveSockets(io, userId);
            if (hasOtherSockets) {
                this.logger.info(`[WS] Skip offline for ${userId}; other socket still active`);
                return;
            }

            const user = await this.disconnectUserUseCase.execute(userId);
            await this.broadcastOnlineUsers(io);
            this.logger.info(`[WS] Presence offline (${reason}) for user: ${user.fullName}`);
        } catch (error) {
            const message = error instanceof Error ? error.message : 'Unknown error';
            this.logger.error(`[WS] Error handling native disconnect for ${userId}: ${message}`);
        }
    }

    private hasOtherActiveSockets(io: Server, userId: string): boolean {
        for (const activeSocket of io.sockets.sockets.values()) {
            if (activeSocket.data.userId === userId) {
                return true;
            }
        }

        return false;
    }

    private async broadcastOnlineUsers(io: Server): Promise<void> {
        const onlineUsers = await this.getOnlineUsersUseCase.execute();
        io.emit('users:online', { data: onlineUsers });
    }
}
