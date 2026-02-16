import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, EMPTY } from 'rxjs';
import { catchError, finalize, tap } from 'rxjs/operators';
import { FriendRequest } from '../../domain/entities/friend-request.entity';
import { Friend } from '../../domain/entities/friend.entity';
import { SendFriendRequestUseCase } from '../../application/use-cases/send-friend-request.use-case';
import { AcceptFriendRequestUseCase } from '../../application/use-cases/accept-friend-request.use-case';
import { RejectFriendRequestUseCase } from '../../application/use-cases/reject-friend-request.use-case';
import { GetPendingRequestsUseCase } from '../../application/use-cases/get-pending-requests.use-case';
import { GetSentRequestsUseCase } from '../../application/use-cases/get-sent-requests.use-case';
import { GetFriendsUseCase } from '../../application/use-cases/get-friends.use-case';
import { RemoveFriendUseCase } from '../../application/use-cases/remove-friend.use-case';

/**
 * FriendState — Presentation layer.
 * Reactive state management for friends feature.
 * Components observe this, never call use cases directly.
 */
export interface FriendStateModel {
    readonly friends: Friend[];
    readonly pendingRequests: FriendRequest[];
    readonly sentRequests: FriendRequest[];
    readonly isLoading: boolean;
    readonly error: string | null;
    readonly successMessage: string | null;
}

const initialState: FriendStateModel = {
    friends: [],
    pendingRequests: [],
    sentRequests: [],
    isLoading: false,
    error: null,
    successMessage: null,
};

@Injectable()
export class FriendState {
    private readonly stateSubject = new BehaviorSubject<FriendStateModel>(initialState);
    readonly state$ = this.stateSubject.asObservable();

    // Selectors
    readonly friends$: Observable<Friend[]> = new Observable(subscriber => {
        this.state$.subscribe(state => subscriber.next(state.friends));
    });

    readonly pendingRequests$: Observable<FriendRequest[]> = new Observable(subscriber => {
        this.state$.subscribe(state => subscriber.next(state.pendingRequests));
    });

    readonly sentRequests$: Observable<FriendRequest[]> = new Observable(subscriber => {
        this.state$.subscribe(state => subscriber.next(state.sentRequests));
    });

    readonly isLoading$: Observable<boolean> = new Observable(subscriber => {
        this.state$.subscribe(state => subscriber.next(state.isLoading));
    });

    readonly error$: Observable<string | null> = new Observable(subscriber => {
        this.state$.subscribe(state => subscriber.next(state.error));
    });

    readonly successMessage$: Observable<string | null> = new Observable(subscriber => {
        this.state$.subscribe(state => subscriber.next(state.successMessage));
    });

    readonly pendingRequestsCount$: Observable<number> = new Observable(subscriber => {
        this.state$.subscribe(state => subscriber.next(state.pendingRequests.length));
    });

    constructor(
        private readonly sendFriendRequestUseCase: SendFriendRequestUseCase,
        private readonly acceptFriendRequestUseCase: AcceptFriendRequestUseCase,
        private readonly rejectFriendRequestUseCase: RejectFriendRequestUseCase,
        private readonly getPendingRequestsUseCase: GetPendingRequestsUseCase,
        private readonly getSentRequestsUseCase: GetSentRequestsUseCase,
        private readonly getFriendsUseCase: GetFriendsUseCase,
        private readonly removeFriendUseCase: RemoveFriendUseCase,
    ) {}

    get snapshot(): FriendStateModel {
        return this.stateSubject.value;
    }

    // ========== Actions ==========

    loadFriends(): Observable<Friend[]> {
        this.patchState({ isLoading: true, error: null });
        return this.getFriendsUseCase.execute().pipe(
            tap(friends => this.patchState({ friends })),
            catchError(err => {
                this.patchState({ error: this.extractError(err) });
                return EMPTY;
            }),
            finalize(() => this.patchState({ isLoading: false })),
        );
    }

    loadPendingRequests(): Observable<FriendRequest[]> {
        this.patchState({ isLoading: true, error: null });
        return this.getPendingRequestsUseCase.execute().pipe(
            tap(pendingRequests => this.patchState({ pendingRequests })),
            catchError(err => {
                this.patchState({ error: this.extractError(err) });
                return EMPTY;
            }),
            finalize(() => this.patchState({ isLoading: false })),
        );
    }

    loadSentRequests(): Observable<FriendRequest[]> {
        this.patchState({ isLoading: true, error: null });
        return this.getSentRequestsUseCase.execute().pipe(
            tap(sentRequests => this.patchState({ sentRequests })),
            catchError(err => {
                this.patchState({ error: this.extractError(err) });
                return EMPTY;
            }),
            finalize(() => this.patchState({ isLoading: false })),
        );
    }

    sendFriendRequest(receiverId: string): Observable<void> {
        this.patchState({ isLoading: true, error: null, successMessage: null });
        return this.sendFriendRequestUseCase.execute(receiverId).pipe(
            tap(() => {
                this.patchState({ successMessage: 'Solicitud de amistad enviada' });
                // Recargar solicitudes enviadas
                this.loadSentRequests().subscribe();
            }),
            catchError(err => {
                this.patchState({ error: this.extractError(err) });
                throw err;
            }),
            finalize(() => this.patchState({ isLoading: false })),
        );
    }

    acceptFriendRequest(requestId: string): Observable<void> {
        this.patchState({ isLoading: true, error: null, successMessage: null });
        return this.acceptFriendRequestUseCase.execute(requestId).pipe(
            tap(() => {
                this.patchState({ successMessage: 'Solicitud de amistad aceptada' });
                // Remover de pendientes localmente
                const pendingRequests = this.snapshot.pendingRequests.filter(r => r.id !== requestId);
                this.patchState({ pendingRequests });
                // Recargar amigos
                this.loadFriends().subscribe();
            }),
            catchError(err => {
                this.patchState({ error: this.extractError(err) });
                throw err;
            }),
            finalize(() => this.patchState({ isLoading: false })),
        );
    }

    rejectFriendRequest(requestId: string): Observable<void> {
        this.patchState({ isLoading: true, error: null, successMessage: null });
        return this.rejectFriendRequestUseCase.execute(requestId).pipe(
            tap(() => {
                this.patchState({ successMessage: 'Solicitud de amistad rechazada' });
                // Remover de pendientes localmente
                const pendingRequests = this.snapshot.pendingRequests.filter(r => r.id !== requestId);
                this.patchState({ pendingRequests });
            }),
            catchError(err => {
                this.patchState({ error: this.extractError(err) });
                throw err;
            }),
            finalize(() => this.patchState({ isLoading: false })),
        );
    }

    removeFriend(friendId: string): Observable<void> {
        this.patchState({ isLoading: true, error: null, successMessage: null });
        return this.removeFriendUseCase.execute(friendId).pipe(
            tap(() => {
                this.patchState({ successMessage: 'Amigo eliminado' });
                // Remover de la lista localmente
                const friends = this.snapshot.friends.filter(f => f.friendId !== friendId);
                this.patchState({ friends });
            }),
            catchError(err => {
                this.patchState({ error: this.extractError(err) });
                throw err;
            }),
            finalize(() => this.patchState({ isLoading: false })),
        );
    }

    clearMessages(): void {
        this.patchState({ error: null, successMessage: null });
    }

    // ========== Private Helpers ==========

    private patchState(patch: Partial<FriendStateModel>): void {
        this.stateSubject.next({ ...this.snapshot, ...patch });
    }

    private extractError(err: unknown): string {
        if (err instanceof Error) {
            return err.message;
        }
        if (typeof err === 'object' && err !== null && 'error' in err) {
            const e = err as { error?: { message?: string } };
            return e.error?.message ?? 'Error desconocido';
        }
        return 'Error desconocido';
    }
}
