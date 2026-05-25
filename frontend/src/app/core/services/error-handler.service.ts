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

        // Log error to console so it's always accessible
        console.error('[GlobalErrorHandler]', error);

        if (!this.isFatalError(error)) {
            return;
        }

        try {
            const router = this.injector.get(Router);
            const errorMessage = error instanceof Error ? error.message : String(error);
            void router.navigate(['/oops'], {
                queryParams: { 
                    type: 'app-error',
                    message: errorMessage
                },
            });
        } catch {
            // Ignore routing errors inside global error handler
        }

        // In production, you could send to an error tracking service here
        // e.g., Sentry, LogRocket, etc.
    }

    private isFatalError(error: unknown): boolean {
        if (!error) return false;

        const errorString = String(error);
        const errorMessage = error instanceof Error ? error.message : errorString;
        const errorStack = error instanceof Error && error.stack ? error.stack : '';

        // Harmless or user-triggered transition cancellation warnings we want to ignore
        const ignoredPatterns = [
            'ExpressionChangedAfterItHasBeenCheckedError',
            'NG0100',
            'Navigation cancelled',
            'NavigationCancelled',
            'NavigationAborted',
            'ResizeObserver loop',
            'transition',
            'gesture',
            'swipe'
        ];

        for (const pattern of ignoredPatterns) {
            if (
                errorMessage.toLowerCase().includes(pattern.toLowerCase()) || 
                errorString.toLowerCase().includes(pattern.toLowerCase()) || 
                errorStack.toLowerCase().includes(pattern.toLowerCase())
            ) {
                return false;
            }
        }

        return true;
    }
}
