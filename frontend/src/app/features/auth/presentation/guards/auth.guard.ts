import { Injectable } from '@angular/core';
import { CanActivate, Router, UrlTree } from '@angular/router';
import { Observable, map } from 'rxjs';
import { AuthState } from '../state/auth.state';

/**
 * AuthGuard — Presentation layer.
 * Protege rutas que requieren autenticación.
 */
@Injectable()
export class AuthGuard implements CanActivate {
    constructor(
        private readonly authState: AuthState,
        private readonly router: Router,
    ) { }

    canActivate(): Observable<boolean | UrlTree> {
        return this.authState.isAuthenticated$.pipe(
            map(isAuth => isAuth || this.router.createUrlTree(['/auth/login'])),
        );
    }
}

/**
 * NoAuthGuard — Presentation layer.
 * Previene que usuarios autenticados accedan a páginas de inicio de sesión/registro.
 */
@Injectable()
export class NoAuthGuard implements CanActivate {
    constructor(
        private readonly authState: AuthState,
        private readonly router: Router,
    ) { }

    canActivate(): Observable<boolean | UrlTree> {
        return this.authState.isAuthenticated$.pipe(
            map(isAuth => !isAuth || this.router.createUrlTree(['/home'])),
        );
    }
}
