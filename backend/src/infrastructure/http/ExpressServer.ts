import express, { Application, Request, Response, NextFunction } from 'express';
import cors from 'cors';
import { envConfig } from '../../shared/env/envConfig';
import { DomainError, ValidationError } from '../../domain/errors/DomainErrors';
import { Logger } from '../../shared/logger/Logger';

export class ExpressServer {
    private app: Application;

    constructor(private readonly logger: Logger) {
        this.app = express();
        this.setupMiddleware();
        this.setupHealthCheck();
    }

    private setupMiddleware(): void {
        const corsOptions: cors.CorsOptions = {
            origin: (origin, callback) => {
                if (!origin) {
                    callback(null, true);
                    return;
                }

                if (envConfig.httpCorsOrigins.includes(origin)) {
                    callback(null, true);
                    return;
                }

                callback(new Error(`Origin ${origin} not allowed by CORS`));
            },
            credentials: true,
            methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
            allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
        };

        this.app.use(cors(corsOptions));
        this.app.options('*', cors(corsOptions));
        this.app.use(express.json());
        this.app.use(express.urlencoded({ extended: true }));

        this.app.use((req: Request, _res: Response, next: NextFunction) => {
            this.logger.info(`[HTTP] ${req.method} ${req.url}`);
            next();
        });
    }

    private setupHealthCheck(): void {
        this.app.get('/health', (_req: Request, res: Response) => {
            res.json({
                status: 'ok',
                timestamp: new Date().toISOString(),
                uptime: process.uptime(),
            });
        });
    }

    /**
     * Error Global para manejar los errores que puedan ocurrir
     */
    setupErrorHandler(): void {
        this.app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
            if (err instanceof ValidationError) {
                this.logger.warn(`[HTTP] Validation error: ${err.message}`, {
                    code: err.code,
                    details: err.details
                });
                res.status(err.httpStatus).json({
                    success: false,
                    error: err.code,
                    message: err.message,
                    details: err.details,
                });
                return;
            }

            // Errores Genericos
            if (err instanceof DomainError) {
                this.logger.warn(`[HTTP] Domain error: ${err.message}`, { code: err.code });
                res.status(err.httpStatus).json({
                    success: false,
                    error: err.code,
                    message: err.message,
                });
                return;
            }

            this.logger.error(`[HTTP] Unexpected error: ${err.message}`, {
                stack: err.stack,
            });

            res.status(500).json({
                success: false,
                error: 'INTERNAL_SERVER_ERROR',
                message: envConfig.isDevelopment ? err.message : 'An unexpected error occurred',
            });
        });
    }

    /**
     * @returns {Application} Application
     */
    getApp(): Application {
        return this.app;
    }
}
