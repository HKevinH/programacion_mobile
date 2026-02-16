import { Server as HttpServer } from 'http';
import { Server, Socket } from 'socket.io';
import { container } from 'tsyringe';
import { envConfig } from '../../shared/env/envConfig';
import { Logger } from '../../shared/logger/Logger';
import { UserSocketController } from '../../interfaces/websocket/UserSocketController';
import { MessageSocketController } from '../../interfaces/websocket/MessageSocketController';

/**
 * Socket.IO server.
 * @description Registra eventos de conexión y delega a controladores de WebSocket.
 * @param {HttpServer} httpServer - Http server
 * @param {container} container - Container de inyeccion de dependencias
 * @param {UserSocketController} userSocketController - Controlador de socket de usuario
 */
export class SocketServer {
    private io: Server;
    private logger: Logger;

    constructor(httpServer: HttpServer) {
        this.logger = container.resolve<Logger>('Logger');

        this.io = new Server(httpServer, {
            cors: {
                origin: envConfig.wsCorsOrigin,
                methods: ['GET', 'POST'],
                credentials: true,
            },
            transports: ['websocket', 'polling'],
        });

        this.registerEvents();
        this.logger.info('[WebSocket] Socket.IO server initialized');
    }

    private registerEvents(): void {
        this.io.on('connection', (socket: Socket) => {
            this.logger.info(`[WebSocket] Client connected: ${socket.id}`);

            // Delega a controladores de WebSocket
            const userSocketController = container.resolve(UserSocketController);
            userSocketController.register(socket, this.io);

            const messageSocketController = container.resolve(MessageSocketController);
            messageSocketController.register(socket, this.io);

            socket.on('disconnect', (reason: string) => {
                this.logger.info(`[WebSocket] Client disconnected: ${socket.id}, reason: ${reason}`);
            });
        });
    }

    /**
     * @returns {Server} Server
     */
    getIO(): Server {
        return this.io;
    }
}
