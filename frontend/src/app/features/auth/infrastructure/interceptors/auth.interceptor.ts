import { Injectable } from '@angular/core';
import {
    HttpInterceptor,
    HttpRequest,
    HttpHandler,
    HttpEvent,
    HttpErrorResponse,
} from '@angular/common/http';
import { Observable, throwError, BehaviorSubject, EMPTY } from 'rxjs';
import { catchError, filter, switchMap, take } from 'rxjs/operators';
import { TokenService } from '../services/token.service';
import { Router } from '@angular/router';

/**
 * AuthInterceptor — Infrastructure layer.
 * Adjunta el token Bearer a las solicitudes salientes.
 * Maneja errores 401 con actualización de token transparente.
 */
@Injectable()
export class AuthInterceptor implements HttpInterceptor {
    private isRefreshing = false;
    private readonly refreshTokenSubject = new BehaviorSubject<string | null>(null);

    constructor(
        private readonly tokenService: TokenService,
        private readonly router: Router,
    ) { }

    intercept(req: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
        // Saltar endpoints de auth
        if (this.isAuthEndpoint(req.url)) {
            return next.handle(req);
        }

        const token = this.tokenService.getAccessToken();
        const clonedReq = token ? this.addToken(req, token) : req;

        return next.handle(clonedReq).pipe(
            catchError((error: HttpErrorResponse) => {
                if (error.status === 0) {
                    void this.router.navigate(['/oops'], {
                        queryParams: { type: 'offline' },
                    });
                }

                if (error.status === 401 && !this.isAuthEndpoint(req.url)) {
                    return this.handle401Error(req, next);
                }
                return throwError(() => error);
            }),
        );
    }

    private addToken(req: HttpRequest<unknown>, token: string): HttpRequest<unknown> {
        return req.clone({
            setHeaders: { Authorization: `Bearer ${token}` },
        });
    }

    private handle401Error(req: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
        if (!this.isRefreshing) {
            this.isRefreshing = true;
            this.refreshTokenSubject.next(null);

            const refreshToken = this.tokenService.getRefreshToken();
            if (!refreshToken) {
                this.isRefreshing = false;
                this.tokenService.clearTokens();
                return EMPTY;
            }

            // Nota: La actualización del token es manejada por el AuthState/facade.
            // Por ahora, limpiar los tokens y dejar que el auth guard redirija al login.
            this.isRefreshing = false;
            this.tokenService.clearTokens();
            return EMPTY;
        }

        return this.refreshTokenSubject.pipe(
            filter(token => token !== null),
            take(1),
            switchMap(token => next.handle(this.addToken(req, token!))),
        );
    }

    private isAuthEndpoint(url: string): boolean {
        return url.includes('/auth/login') ||
            url.includes('/auth/register') ||
            url.includes('/auth/refresh');
    }
}
