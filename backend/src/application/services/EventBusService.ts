import { injectable, inject } from 'tsyringe';
import { Logger } from '../../shared/logger/Logger';

/**
 * Aplicacion Service: Maneja los eventos
 * @description Maneja los eventos de la aplicacion y los envia a los handlers
 */
@injectable()
export class EventBusService {
    private handlers: Map<string, Array<(payload: Record<string, unknown>) => Promise<void>>> = new Map();

    constructor(@inject('Logger') private readonly logger: Logger) { }

    subscribe(eventName: string, handler: (payload: Record<string, unknown>) => Promise<void>): void {
        const existing = this.handlers.get(eventName) ?? [];
        existing.push(handler);
        this.handlers.set(eventName, existing);
        this.logger.info(`[EventBus] Subscribed to event: ${eventName}`);
    }

    async publish(eventName: string, payload: Record<string, unknown>): Promise<void> {
        const handlers = this.handlers.get(eventName) ?? [];
        this.logger.info(`[EventBus] Publishing event: ${eventName} to ${handlers.length} handler(s)`);

        await Promise.allSettled(
            handlers.map((handler) => handler(payload))
        );
    }
}
