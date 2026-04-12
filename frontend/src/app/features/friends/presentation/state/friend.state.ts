import { Injectable } from '@angular/core';
import { BehaviorSubject, EMPTY, Observable, Subject, Subscription, forkJoin, map } from 'rxjs';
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
import { SocketService } from 'src/app/core/services/socket.service';
import { FRIEND_SOCKET_EVENTS, FriendRequestSocketPayload } from '../../infrastructure/friend-socket-events';

/**
 * FriendState - Presentation layer.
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
    private readonly friendRequestAcceptedSubject = new Subject<Friend>();
    private realtimeSyncSubscription = Subscription.EMPTY;

    readonly state$ = this.stateSubject.asObservable();
    readonly friendRequestAccepted$ = this.friendRequestAcceptedSubject.asObservable();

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
        private readonly socketService: SocketService,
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
                this.refreshAll({ silent: true }).subscribe();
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
                this.refreshAll({ silent: true }).subscribe();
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

    refreshAll(options?: { silent?: boolean }): Observable<void> {
        const silent = options?.silent ?? false;

        if (!silent) {
            this.patchState({ isLoading: true, error: null });
        }

        return forkJoin({
            friends: this.getFriendsUseCase.execute(),
            pendingRequests: this.getPendingRequestsUseCase.execute(),
            sentRequests: this.getSentRequestsUseCase.execute(),
        }).pipe(
            tap(({ friends, pendingRequests, sentRequests }) => {
                this.patchState({ friends, pendingRequests, sentRequests });
            }),
            map(() => void 0),
            catchError(err => {
                this.patchState({ error: this.extractError(err) });
                return EMPTY;
            }),
            finalize(() => {
                if (!silent) {
                    this.patchState({ isLoading: false });
                }
            }),
        );
    }

    startRealtimeSync(): void {
        this.stopRealtimeSync();
        this.bindSocketEvents();
        this.refreshAll({ silent: true }).subscribe();
    }

    stopRealtimeSync(): void {
        this.realtimeSyncSubscription.unsubscribe();
        this.realtimeSyncSubscription = Subscription.EMPTY;
    }

    // ========== Private Helpers ==========

    private bindSocketEvents(): void {
        this.realtimeSyncSubscription = new Subscription();

        this.realtimeSyncSubscription.add(
            this.socketService
                .on<FriendRequestSocketPayload>(FRIEND_SOCKET_EVENTS.FRIEND_REQUEST_SENT)
                .subscribe(() => {
                    this.loadPendingRequests().subscribe();
                }),
        );

        this.realtimeSyncSubscription.add(
            this.socketService
                .on<FriendRequestSocketPayload>(FRIEND_SOCKET_EVENTS.FRIEND_REQUEST_ACCEPTED)
                .subscribe((payload) => {
                    this.refreshAll({ silent: true }).subscribe(() => {
                        const acceptedFriend = this.snapshot.friends.find(
                            friend => friend.friendId === payload.receiverId,
                        );
                        if (acceptedFriend) {
                            this.friendRequestAcceptedSubject.next(acceptedFriend);
                        }
                    });
                }),
        );
    }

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
