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
import { LoginWithGoogleUseCase } from '../features/auth/application/use-cases/login-with-google.use-case';
import { LogoutUserUseCase } from '../features/auth/application/use-cases/logout-user.use-case';
import { UpdateProfileImageUseCase } from '../features/auth/application/use-cases/update-profile-image.use-case';
import { GetCurrentUserUseCase } from '../features/auth/application/use-cases/get-current-user.use-case';
import { UpdateAthletePreferencesUseCase } from '../features/auth/application/use-cases/update-athlete-preferences.use-case';
import { AuthState } from '../features/auth/presentation/state/auth.state';
import { AuthGuard, NoAuthGuard } from '../features/auth/presentation/guards/auth.guard';

// Friends — Domain + Application + Infrastructure wiring (global singletons)
import { FriendRepository } from '../features/friends/domain/repositories/friend.repository';
import { HttpFriendRepository } from '../features/friends/infrastructure/repositories/http-friend.repository';
import { SendFriendRequestUseCase } from '../features/friends/application/use-cases/send-friend-request.use-case';
import { AcceptFriendRequestUseCase } from '../features/friends/application/use-cases/accept-friend-request.use-case';
import { RejectFriendRequestUseCase } from '../features/friends/application/use-cases/reject-friend-request.use-case';
import { GetPendingRequestsUseCase } from '../features/friends/application/use-cases/get-pending-requests.use-case';
import { GetSentRequestsUseCase } from '../features/friends/application/use-cases/get-sent-requests.use-case';
import { GetFriendsUseCase } from '../features/friends/application/use-cases/get-friends.use-case';
import { RemoveFriendUseCase } from '../features/friends/application/use-cases/remove-friend.use-case';
import { FriendState } from '../features/friends/presentation/state/friend.state';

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
        LoginWithGoogleUseCase,
        LogoutUserUseCase,
        UpdateProfileImageUseCase,
        GetCurrentUserUseCase,
        UpdateAthletePreferencesUseCase,

        // Auth — Presentation layer (state + guards, global singletons)
        AuthState,
        AuthGuard,
        NoAuthGuard,

        // Friends — Dependency Inversion: Domain port → Infrastructure adapter
        { provide: FriendRepository, useClass: HttpFriendRepository },

        // Friends — Application layer (use cases)
        SendFriendRequestUseCase,
        AcceptFriendRequestUseCase,
        RejectFriendRequestUseCase,
        GetPendingRequestsUseCase,
        GetSentRequestsUseCase,
        GetFriendsUseCase,
        RemoveFriendUseCase,

        // Friends — Presentation layer (state, global singleton)
        FriendState,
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
