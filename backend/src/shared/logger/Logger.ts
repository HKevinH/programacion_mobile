/**
 * Logger interface — abstraction for logging.
 * Infrastructure will provide the implementation (console, winston, etc.)
 */
export interface Logger {
    info(message: string, meta?: Record<string, unknown>): void;
    warn(message: string, meta?: Record<string, unknown>): void;
    error(message: string, meta?: Record<string, unknown>): void;
    debug(message: string, meta?: Record<string, unknown>): void;
}

/**
 * Console-based Logger implementation.
 */
export class ConsoleLogger implements Logger {
    private formatMessage(level: string, message: string, meta?: Record<string, unknown>): string {
        const timestamp = new Date().toISOString();
        const metaStr = meta ? ` ${JSON.stringify(meta)}` : '';
        return `[${timestamp}] [${level.toUpperCase()}] ${message}${metaStr}`;
    }

    info(message: string, meta?: Record<string, unknown>): void {
        console.log(this.formatMessage('INFO', message, meta));
    }

    warn(message: string, meta?: Record<string, unknown>): void {
        console.warn(this.formatMessage('WARN', message, meta));
    }

    error(message: string, meta?: Record<string, unknown>): void {
        console.error(this.formatMessage('ERROR', message, meta));
    }

    debug(message: string, meta?: Record<string, unknown>): void {
        console.debug(this.formatMessage('DEBUG', message, meta));
    }
}
