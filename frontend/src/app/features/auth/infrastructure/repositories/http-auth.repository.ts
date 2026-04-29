import { Injectable } from '@angular/core';
import { Observable, map, switchMap, tap } from 'rxjs';
import { ApiService } from '../../../../core/services/api.service';
import { ApiResponse, AuthResponseDto, UserDto } from '../../application/dtos/auth.dto';
import { AuthSession } from '../../domain/entities/auth-session.entity';
import { User } from '../../domain/entities/user.entity';
import {
    AuthRepository,
    LoginParams,
    LoginWithGoogleParams,
    RegisterParams,
    UpdateAthletePreferencesParams,
} from '../../domain/repositories/auth.repository';
import { AuthMapper } from '../mappers/auth.mapper';
import { TokenService } from '../services/token.service';

/**
 * HttpAuthRepository — Infrastructure layer.
 * Concrete implementation of AuthRepository using HTTP.
 * This is the ONLY place where API calls for auth happen.
 */
@Injectable()
export class HttpAuthRepository extends AuthRepository {

    constructor(
        private readonly api: ApiService,
        private readonly tokenService: TokenService,
    ) {
        super();
    }

    register(params: RegisterParams): Observable<AuthSession> {
        // /users/register crea la cuenta pero no devuelve access/refresh tokens.
        // Luego se autentica inmediatamente con /auth/login para crear una sesión válida.
        return this.api.post<ApiResponse<{ id: string }>>('/users/register', params).pipe(
            switchMap(() =>
                this.api.post<ApiResponse<AuthResponseDto>>('/auth/login', {
                    email: params.email,
                    password: params.password,
                }),
            ),
            map(res => AuthMapper.toDomainSession(res.data)),
            tap(session => this.persistSession(session, true)),
        );
    }

    login(params: LoginParams): Observable<AuthSession> {
        return this.api.post<ApiResponse<AuthResponseDto>>('/auth/login', {
            email: params.email,
            password: params.password,
        }).pipe(
            map(res => AuthMapper.toDomainSession(res.data)),
            tap(session => this.persistSession(session, params.rememberSession ?? true)),
        );
    }

    loginWithGoogle(params: LoginWithGoogleParams): Observable<AuthSession> {
        return this.api.post<ApiResponse<AuthResponseDto>>('/auth/google', { idToken: params.idToken }).pipe(
            map(res => AuthMapper.toDomainSession(res.data)),
            tap(session => this.persistSession(session, params.rememberSession ?? true)),
        );
    }

    loginWithGoogle(params: LoginWithGoogleParams): Observable<AuthSession> {
        return this.api.post<ApiResponse<AuthResponseDto>>('/auth/google', { idToken: params.idToken }).pipe(
            map(res => AuthMapper.toDomainSession(res.data)),
            tap(session => this.persistSession(session)),
        );
    }

    logout(): Observable<void> {
        const refreshToken = this.tokenService.getRefreshToken();
        return this.api.post<void>('/auth/logout', { refreshToken }).pipe(
            tap(() => this.tokenService.clearTokens()),
        );
    }

    getCurrentUser(): Observable<User> {
        return this.api.get<ApiResponse<UserDto>>('/auth/me').pipe(
            map(res => AuthMapper.toDomainUser(res.data)),
        );
    }

    refreshToken(refreshToken: string): Observable<AuthSession> {
        return this.api.post<ApiResponse<AuthResponseDto>>('/auth/refresh', { refreshToken }).pipe(
            map(res => AuthMapper.toDomainSession(res.data)),
            tap(session => this.persistSession(session, this.tokenService.isPersistentSession())),
        );
    }

    updateProfileImage(file: File): Observable<{ profileImageUrl: string }> {
        const formData = new FormData();
        formData.append('image', file);

        return this.api.patch<ApiResponse<{ userId: string; profileImageUrl: string }>>('/users/profile-image', formData).pipe(
            map(res => ({
                profileImageUrl: res.data.profileImageUrl,
            })),
        );
    }

    updateAthletePreferences(params: UpdateAthletePreferencesParams): Observable<User> {
        return this.api.patch<ApiResponse<UserDto>>('/users/me/athlete-preferences', params).pipe(
            map(res => AuthMapper.toDomainUser(res.data)),
        );
    }

    private persistSession(session: AuthSession, rememberSession: boolean): void {
        this.tokenService.setTokens(session.accessToken, session.refreshToken, rememberSession);
    }
}
