import { Server as HttpServer } from 'http';
import { Server, Socket } from 'socket.io';
import { container } from 'tsyringe';
import { envConfig } from '../../shared/env/envConfig';
import { Logger } from '../../shared/logger/Logger';
import { UserSocketController } from '../../interfaces/websocket/UserSocketController';
import { MessageSocketController } from '../../interfaces/websocket/MessageSocketController';
import { GroupMessageSocketController } from '../../interfaces/websocket/GroupMessageSocketController';
import { FirebaseInitializer } from '../config/firebase';
import { SocketGateway } from './SocketGateway';
import { getUserRoom } from '../../interfaces/websocket/events';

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
                origin: (origin, callback) => {
                    // Native mobile clients can connect without Origin header.
                    if (!origin) {
                        callback(null, true);
                        return;
                    }

                    if (envConfig.wsCorsOrigins.includes(origin)) {
                        callback(null, true);
                        return;
                    }

                    this.logger.warn(`[WebSocket] Blocked CORS origin: ${origin}`);
                    callback(new Error(`Origin ${origin} not allowed by WS CORS`));
                },
                methods: ['GET', 'POST'],
                credentials: true,
            },
            transports: ['websocket', 'polling'],
        });

        this.registerAuthMiddleware();
        this.registerEvents();
        SocketGateway.setIO(this.io);
        this.logger.info('[WebSocket] Socket.IO server initialized');
    }

    private registerAuthMiddleware(): void {
        this.io.use(async (socket, next) => {
            try {
                const authToken =
                    typeof socket.handshake.auth?.token === 'string'
                        ? socket.handshake.auth.token
                        : undefined;
                const bearerToken = typeof socket.handshake.headers.authorization === 'string'
                    ? socket.handshake.headers.authorization.replace(/^Bearer\s+/i, '')
                    : undefined;
                const token = authToken ?? bearerToken;

                if (!token) {
                    next();
                    return;
                }

                const auth = FirebaseInitializer.getAuth();
                const decoded = await auth.verifyIdToken(token);

                socket.data.userId = decoded.uid;
                socket.data.userEmail = decoded.email;
                socket.join(getUserRoom(decoded.uid));

                this.logger.info(`[WebSocket] Authenticated socket: ${decoded.uid}`);
                next();
            } catch (error) {
                const message = error instanceof Error ? error.message : 'Socket authentication failed';
                this.logger.warn(`[WebSocket] ${message}`);
                next(new Error('UNAUTHORIZED_SOCKET'));
            }
        });
    }

    private registerEvents(): void {
        this.io.on('connection', (socket: Socket) => {
            this.logger.info(`[WebSocket] Client connected: ${socket.id}`);

            // Delega a controladores de WebSocket
            const userSocketController = container.resolve(UserSocketController);
            userSocketController.register(socket, this.io);

            const messageSocketController = container.resolve(MessageSocketController);
            messageSocketController.register(socket, this.io);

            const groupMessageSocketController = new GroupMessageSocketController();
            groupMessageSocketController.register(socket, this.io);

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
