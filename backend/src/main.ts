import 'reflect-metadata';
import { createServer } from 'http';
import { configureDependencies } from './infrastructure/config/container';
import { ExpressServer } from './infrastructure/http/ExpressServer';
import { SocketServer } from './infrastructure/websocket/SocketServer';
import { envConfig } from './shared/env/envConfig';
import { ConsoleLogger } from './shared/logger/Logger';
import { createUserRoutes } from './infrastructure/http/routes/user.routes';
import swaggerUi from 'swagger-ui-express';
import { swaggerSpec } from './infrastructure/http/swagger/swagger.config';
import { createSportsRoutes } from 'infrastructure/http/routes/sports.routes';
import { createServicesRoutes } from 'infrastructure/http/routes/services.routes';
import { createFriendRoutes } from 'infrastructure/http/routes/friends.routes';
import { createMessageRoutes } from './infrastructure/http/routes/messages.routes';
import { createPushRoutes } from './infrastructure/http/routes/push.routes';
import { createCourtRoutes } from './infrastructure/http/routes/courts.routes';
import { createGroupRoutes } from './infrastructure/http/routes/groups.routes';
import { createAuthRoutes } from './infrastructure/http/routes/auth.routes';
import { createCommunityRoutes } from './infrastructure/http/routes/community.routes';
import { registerEventSubscribers } from './infrastructure/notifications/registerEventSubscribers';

/**
 * Bootstrap de la aplicacion
 * @description Inicializa la aplicacion
 */
async function bootstrap(): Promise<void> {
    const logger = new ConsoleLogger();

    logger.info('🚀 Starting application...');
    logger.info(`📍 Environment: ${envConfig.nodeEnv}`);

    configureDependencies();
    logger.info('✅ Dependencies configured');

    const expressServer = new ExpressServer(logger);
    const app = expressServer.getApp();

    app.use('/api', createUserRoutes());
    app.use('/api', createSportsRoutes());
    app.use('/api', createServicesRoutes());
    app.use('/api', createFriendRoutes());
    app.use('/api', createMessageRoutes());
    app.use('/api', createPushRoutes());
    app.use('/api', createCourtRoutes());
    app.use('/api', createGroupRoutes());
    app.use('/api', createAuthRoutes());
    app.use('/api', createCommunityRoutes());
    
    logger.info('✅ HTTP routes registered');
    registerEventSubscribers();
    logger.info('✅ Event subscribers registered');

    // Swagger UI
    app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
        customCss: '.swagger-ui .topbar { display: none }',
        customSiteTitle: 'DDD Backend — API Docs',
    }));
    app.get('/api-docs.json', (_req, res) => res.json(swaggerSpec));
    logger.info(`📚 Swagger docs: http://localhost:${envConfig.port}/api-docs`);

    expressServer.setupErrorHandler();

    const httpServer = createServer(app);

    const socketServer = new SocketServer(httpServer);
    logger.info('✅ WebSocket server initialized');

    httpServer.listen(envConfig.port, () => {
        logger.info(`🌐 HTTP server running on http://localhost:${envConfig.port}`);
        logger.info(`🔌 WebSocket server running on ws://localhost:${envConfig.port}`);
        logger.info(`❤️  Health check: http://localhost:${envConfig.port}/health`);
    });

    const shutdown = () => {
        logger.info('🛑 Shutting down gracefully...');
        socketServer.getIO().close();
        httpServer.close(() => {
            logger.info('👋 Server closed');
            process.exit(0);
        });
    };

    process.on('SIGINT', shutdown);
    process.on('SIGTERM', shutdown);
}

bootstrap().catch((error) => {
    console.error('❌ Failed to start application:', error);
    process.exit(1);
});
