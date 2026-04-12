import { ErrorHandler, Injectable, Injector } from '@angular/core';
import { LoadingService } from './loading.service';
import { Router } from '@angular/router';

/**
 * GlobalErrorHandler — Core layer.
 * Catches all unhandled errors across the application.
 * Logs them and dismisses any active loading overlays.
 */
@Injectable()
export class GlobalErrorHandler implements ErrorHandler {
    constructor(private readonly injector: Injector) { }

    handleError(error: unknown): void {
        // Dismiss any active loading
        try {
            const loading = this.injector.get(LoadingService);
            loading.dismiss();
        } catch { /* LoadingService may not be available */ }

        // Log error
        console.error('[GlobalErrorHandler]', error);

        try {
            const router = this.injector.get(Router);
            void router.navigate(['/oops'], {
                queryParams: { type: 'app-error' },
            });
        } catch {
            // Ignore routing errors inside global error handler
        }

        // In production, you could send to an error tracking service here
        // e.g., Sentry, LogRocket, etc.
    }
}
