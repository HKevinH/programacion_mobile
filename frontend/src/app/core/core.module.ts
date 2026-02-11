import { NgModule, Optional, SkipSelf, ErrorHandler } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClientModule, HTTP_INTERCEPTORS } from '@angular/common/http';
import { AuthInterceptor } from '../features/auth/infrastructure/interceptors/auth.interceptor';
import { GlobalErrorHandler } from './services/error-handler.service';

// Auth — Domain + Application + Infrastructure wiring (global singletons)
import { AuthRepository } from '../features/auth/domain/repositories/auth.repository';
import { HttpAuthRepository } from '../features/auth/infrastructure/repositories/http-auth.repository';
import { RegisterUserUseCase } from '../features/auth/application/use-cases/register-user.use-case';
import { LoginUserUseCase } from '../features/auth/application/use-cases/login-user.use-case';
import { LogoutUserUseCase } from '../features/auth/application/use-cases/logout-user.use-case';
import { AuthState } from '../features/auth/presentation/state/auth.state';
import { AuthGuard, NoAuthGuard } from '../features/auth/presentation/guards/auth.guard';

/**
 * CoreModule — singleton services and app-wide providers.
 * Must be imported ONLY in AppModule.
 * Prevents re-import with the guard constructor.
 *
 * Auth providers live here so AuthGuard/AuthState are available
 * globally for route protection, not scoped to the lazy AuthModule.
 */
@NgModule({
    imports: [
        CommonModule,
        HttpClientModule,
    ],
    providers: [
        // Global error handler
        { provide: ErrorHandler, useClass: GlobalErrorHandler },

        // HTTP Interceptor for auth tokens
        {
            provide: HTTP_INTERCEPTORS,
            useClass: AuthInterceptor,
            multi: true,
        },

        // Auth — Dependency Inversion: Domain port → Infrastructure adapter
        { provide: AuthRepository, useClass: HttpAuthRepository },

        // Auth — Application layer (use cases)
        RegisterUserUseCase,
        LoginUserUseCase,
        LogoutUserUseCase,

        // Auth — Presentation layer (state + guards, global singletons)
        AuthState,
        AuthGuard,
        NoAuthGuard,
    ],
})
export class CoreModule {
    constructor(@Optional() @SkipSelf() parentModule: CoreModule) {
        if (parentModule) {
            throw new Error(
                'CoreModule is already loaded. Import it ONLY in AppModule.'
            );
        }
    }
}
