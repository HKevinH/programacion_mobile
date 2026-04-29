import { Injectable } from '@angular/core';
import { BehaviorSubject, EMPTY, from, Observable } from 'rxjs';
import { catchError, finalize, switchMap, tap } from 'rxjs/operators';
import { User } from '../../domain/entities/user.entity';
import { AuthSession } from '../../domain/entities/auth-session.entity';
import { RegisterUserUseCase } from '../../application/use-cases/register-user.use-case';
import { LoginUserUseCase } from '../../application/use-cases/login-user.use-case';
import { LoginWithGoogleUseCase } from '../../application/use-cases/login-with-google.use-case';
import { LogoutUserUseCase } from '../../application/use-cases/logout-user.use-case';
import { UpdateProfileImageUseCase } from '../../application/use-cases/update-profile-image.use-case';
import { GetCurrentUserUseCase } from '../../application/use-cases/get-current-user.use-case';
import { UpdateAthletePreferencesUseCase } from '../../application/use-cases/update-athlete-preferences.use-case';
import { TokenService } from '../../infrastructure/services/token.service';
import { PushNotificationsService } from 'src/app/core/services/push-notifications.service';
import { ChatState } from 'src/app/features/chats/presentation/state/chat.state';

/**
 * AuthState — Presentation layer.
 * Reactive state management for authentication.
 * Components observes this, never calls use cases directly.
 */
export interface AuthStateModel {
    readonly user: User | null;
    readonly isAuthenticated: boolean;
    readonly isLoading: boolean;
    readonly error: string | null;
}

const initialState: AuthStateModel = {
    user: null,
    isAuthenticated: false,
    isLoading: false,
    error: null,
};

@Injectable()
export class AuthState {
    private readonly stateSubject = new BehaviorSubject<AuthStateModel>(initialState);
    readonly state$ = this.stateSubject.asObservable();

    // Selectors
    readonly user$: Observable<User | null> = new Observable(subscriber => {
        this.state$.subscribe(state => subscriber.next(state.user));
    });

    readonly isAuthenticated$: Observable<boolean> = new Observable(subscriber => {
        this.state$.subscribe(state => subscriber.next(state.isAuthenticated));
    });

    readonly isLoading$: Observable<boolean> = new Observable(subscriber => {
        this.state$.subscribe(state => subscriber.next(state.isLoading));
    });

    readonly error$: Observable<string | null> = new Observable(subscriber => {
        this.state$.subscribe(state => subscriber.next(state.error));
    });

    constructor(
        private readonly registerUseCase: RegisterUserUseCase,
        private readonly loginUseCase: LoginUserUseCase,
        private readonly loginWithGoogleUseCase: LoginWithGoogleUseCase,
        private readonly logoutUseCase: LogoutUserUseCase,
        private readonly updateProfileImageUseCase: UpdateProfileImageUseCase,
        private readonly updateAthletePreferencesUseCase: UpdateAthletePreferencesUseCase,
        private readonly getCurrentUserUseCase: GetCurrentUserUseCase,
        private readonly tokenService: TokenService,
        private readonly pushNotificationsService: PushNotificationsService,
        private readonly chatState: ChatState,
    ) {
        this.checkExistingSession();
    }

    get snapshot(): AuthStateModel {
        return this.stateSubject.value;
    }

    register(
        email: string,
        password: string,
        displayName: string,
        lastName: string,
        birthDate: string,
        role: 'athlete' | 'court_landlord',
    ): Observable<AuthSession> {
        this.patchState({ isLoading: true, error: null });
        return this.registerUseCase.execute(email, password, displayName, lastName, birthDate, role).pipe(
            tap(session => this.onAuthSuccess(session)),
            catchError(err => {
                console.log(err);
                this.patchState({ error: this.extractError(err), isLoading: false });
                throw err;
            }),
            finalize(() => this.patchState({ isLoading: false })),
        );
    }

    login(email: string, password: string, rememberSession = true): Observable<AuthSession> {
        this.patchState({ isLoading: true, error: null });
        return this.loginUseCase.execute(email, password, rememberSession).pipe(
            tap(session => this.onAuthSuccess(session)),
            catchError(err => {
                console.log(err);
                this.patchState({ error: this.extractError(err), isLoading: false });
                throw err;
            }),
            finalize(() => this.patchState({ isLoading: false })),
        );
    }

    loginWithGoogle(idToken: string, rememberSession = true): Observable<AuthSession> {
        this.patchState({ isLoading: true, error: null });
        return this.loginWithGoogleUseCase.execute(idToken, rememberSession).pipe(
            tap(session => this.onAuthSuccess(session)),
            catchError(err => {
                console.log(err);
                this.patchState({ error: this.extractError(err), isLoading: false });
                throw err;
            }),
            finalize(() => this.patchState({ isLoading: false })),
        );
    }

    loginWithGoogle(idToken: string): Observable<AuthSession> {
        this.patchState({ isLoading: true, error: null });
        return this.loginWithGoogleUseCase.execute(idToken).pipe(
            tap(session => this.onAuthSuccess(session)),
            catchError(err => {
                console.log(err);
                this.patchState({ error: this.extractError(err), isLoading: false });
                throw err;
            }),
            finalize(() => this.patchState({ isLoading: false })),
        );
    }

    logout(): Observable<void> {
        this.patchState({ isLoading: true, error: null });
        return from(this.pushNotificationsService.unregisterCurrentToken()).pipe(
            switchMap(() => this.logoutUseCase.execute()),
            tap(() => this.onLogout()),
            catchError(() => {
                this.onLogout();
                return EMPTY;
            }),
            finalize(() => this.patchState({ isLoading: false })),
        );
    }

    clearError(): void {
        this.patchState({ error: null });
    }

    setError(error: string): void {
        this.patchState({ error });
    }

    updateProfileImage(file: File): Observable<{ profileImageUrl: string }> {
        this.patchState({ isLoading: true, error: null });
        return this.updateProfileImageUseCase.execute(file).pipe(
            tap(({ profileImageUrl }) => {
                const currentUser = this.snapshot.user;
                if (!currentUser) return;

                this.patchState({
                    user: {
                        ...currentUser,
                        profileImageUrl,
                        photoUrl: profileImageUrl,
                        updatedAt: new Date(),
                    },
                });
            }),
            catchError(err => {
                this.patchState({ error: this.extractError(err) });
                throw err;
            }),
            finalize(() => this.patchState({ isLoading: false })),
        );
    }

    updateAthletePreferences(params: {
        favoriteSportIds: string[];
        baseLocation: {
            latitude: number;
            longitude: number;
            city?: string;
            address?: string;
        } | null;
        preferredRadiusKm?: number;
    }): Observable<User> {
        this.patchState({ isLoading: true, error: null });
        return this.updateAthletePreferencesUseCase.execute(params).pipe(
            tap((updatedUser) => {
                this.patchState({
                    user: {
                        ...(this.snapshot.user ?? updatedUser),
                        ...updatedUser,
                    },
                });
            }),
            catchError(err => {
                this.patchState({ error: this.extractError(err) });
                throw err;
            }),
            finalize(() => this.patchState({ isLoading: false })),
        );
    }

    private onAuthSuccess(session: AuthSession): void {
        this.chatState.startSession(session.accessToken);
        this.patchState({
            user: session.user,
            isAuthenticated: true,
            error: null,
        });
    }

    private onLogout(): void {
        this.chatState.resetSession();
        this.tokenService.clearTokens();
        this.patchState({ ...initialState });
    }

    private checkExistingSession(): void {
        const token = this.tokenService.getAccessToken();
        if (!token) {
            return;
        }

        if (this.tokenService.isTokenExpired(token)) {
            this.onLogout();
            return;
        }

        this.patchState({
            isAuthenticated: true,
            isLoading: true,
            error: null,
        });
        this.chatState.startSession(token);

        this.getCurrentUserUseCase.execute().pipe(
            tap(user => {
                this.patchState({
                    user,
                    isAuthenticated: true,
                    error: null,
                });
            }),
            catchError(err => {
                this.onLogout();
                this.patchState({ error: this.extractError(err) });
                return EMPTY;
            }),
            finalize(() => this.patchState({ isLoading: false })),
        ).subscribe();
    }

    private patchState(patch: Partial<AuthStateModel>): void {
        this.stateSubject.next({ ...this.stateSubject.value, ...patch });
    }

    private extractError(err: unknown): string {
        if (err instanceof Error) return err.message;
        if (typeof err === 'object' && err !== null && 'error' in err) {
            const httpErr = err as { error?: { message?: string } };
            return httpErr.error?.message ?? 'Error desconocido';
        }
        return 'Error desconocido';
    }
}
