import { Component, OnDestroy, OnInit } from '@angular/core';
import { ToastController, AlertController } from '@ionic/angular';
import { Subject, switchMap, takeUntil } from 'rxjs';
import { ActivatedRoute, Router } from '@angular/router';
import { FriendState } from '../../state/friend.state';
import { UserSearchService } from '../../../infrastructure/services/user-search.service';
import { UserSearchMapper } from '../../../infrastructure/mappers/user-search.mapper';
import { Friend } from '../../../domain/entities/friend.entity';
import { UserCardAction, UserCardData } from 'src/app/shared/components/user-card/user-card.component';

type SearchRelationshipStatus = 'none' | 'friend' | 'sent' | 'received';

@Component({
    selector: 'app-friends-main',
    templateUrl: './friends-main.page.html',
    styleUrls: ['./friends-main.page.scss'],
    standalone: false,
})
export class FriendsMainPage implements OnInit, OnDestroy {
    activeTab: 'friends' | 'requests' | 'search' = 'friends';
    friends$ = this.friendState.friends$;
    isLoading$ = this.friendState.isLoading$;
    filteredFriends: Friend[] = [];
    searchTerm = '';
    private allFriends: Friend[] = [];

    pendingRequests$ = this.friendState.pendingRequests$;
    sentRequests$ = this.friendState.sentRequests$;

    userSearchTerm = '';
    userSearchResults: UserCardData[] = [];
    userSearching = false;
    userSearchError = '';
    activeUserActionId: string | null = null;
    private userSearchSubject = new Subject<string>();
    private friendIds = new Set<string>();
    private sentRequestReceiverIds = new Set<string>();
    private pendingRequestSenderIds = new Set<string>();

    private readonly destroy$ = new Subject<void>();

    constructor(
        private readonly friendState: FriendState,
        private readonly userSearchService: UserSearchService,
        private readonly toastController: ToastController,
        private readonly alertController: AlertController,
        private readonly router: Router,
        private readonly route: ActivatedRoute,
    ) {}

    ngOnInit(): void {
        this.refreshFriendsData();
        this.subscribeToFriends();
        this.subscribeToFriendRelationshipState();
        this.setupUserSearch();
        this.subscribeToFriendAcceptedNotifications();
        this.syncTabFromQueryParams();
    }

    ionViewWillEnter(): void {
        this.friendState.startRealtimeSync();
    }

    ionViewDidLeave(): void {
        this.friendState.stopRealtimeSync();
    }

    ngOnDestroy(): void {
        this.friendState.stopRealtimeSync();
        this.destroy$.next();
        this.destroy$.complete();
    }

    setTab(tab: any): void {
        if (tab === 'friends' || tab === 'requests' || tab === 'search') {
            this.activeTab = tab;
        }
    }

    loadFriends(): void {
        this.friendState.loadFriends().subscribe();
    }

    onOpenChat(friend: Friend): void {
        this.router.navigate(['/home/chats/chat'], {
            queryParams: {
                friendId: friend.friendId,
                friendName: friend.friendName,
            },
        });
    }

    onFriendSearchChange(event: any): void {
        this.searchTerm = (event.detail.value || '').toLowerCase();
        this.filterFriends();
    }

    onRemoveFriend(friend: Friend): void {
        this.friendState.removeFriend(friend.friendId).subscribe();
    }

    onAcceptRequest(requestId: string): void {
        this.friendState.acceptFriendRequest(requestId).subscribe();
    }

    onRejectRequest(requestId: string): void {
        this.friendState.rejectFriendRequest(requestId).subscribe();
    }

    setupUserSearch(): void {
        this.userSearchSubject.pipe(
            takeUntil(this.destroy$),
            switchMap(term => {
                this.userSearching = true;
                this.userSearchError = '';
                return this.userSearchService.searchUsers(term);
            }),
        ).subscribe({
            next: results => {
                this.userSearchResults = UserSearchMapper.toUserCardList(results);
                this.applySearchRelationshipStatuses();
                this.userSearching = false;
            },
            error: () => {
                this.userSearchError = 'Error al buscar usuarios';
                this.userSearchResults = [];
                this.userSearching = false;
            },
        });
    }

    onUserSearchChange(event: any): void {
        const value = event.detail.value || '';
        this.userSearchTerm = value;
        if (value.trim().length >= 2) {
            this.userSearchSubject.next(value);
        } else {
            this.userSearchResults = [];
        }
    }

    getUserCardActions(_user: UserCardData): UserCardAction[] {
        const status = this.getRelationshipStatus(_user.id);

        if (status === 'friend') {
            return [{
                id: 'already-friend',
                icon: 'checkmark-circle',
                label: 'Amigos',
                color: 'success',
                fill: 'outline',
                disabled: true,
            }];
        }

        if (status === 'sent') {
            return [{
                id: 'request-sent',
                icon: 'paper-plane',
                label: 'Enviada',
                color: 'medium',
                fill: 'outline',
                disabled: true,
            }];
        }

        if (status === 'received') {
            return [{
                id: 'view-request',
                icon: 'mail-open',
                label: 'Ver solicitud',
                color: 'secondary',
                fill: 'outline',
                disabled: false,
            }];
        }

        return [{
            id: 'send-request',
            icon: 'person-add',
            label: 'Enviar solicitud',
            color: 'primary',
            fill: 'solid',
            disabled: false,
        }];
    }

    async onUserCardAction(event: { actionId: string; user: UserCardData }): Promise<void> {
        if (event.actionId === 'view-request') {
            this.activeTab = 'requests';
            return;
        }
        if (event.actionId !== 'send-request') return;
        if (this.getRelationshipStatus(event.user.id) !== 'none') return;
        if (this.activeUserActionId) return;

        this.activeUserActionId = event.user.id;

        this.friendState.sendFriendRequest(event.user.id).subscribe({
            next: async () => {
                this.activeUserActionId = null;
                this.sentRequestReceiverIds.add(event.user.id);
                this.applySearchRelationshipStatuses();
                
                const alert = await this.alertController.create({
                    header: '¡Solicitud Enviada!',
                    message: `Se ha enviado una solicitud de amistad a ${event.user.name}.`,
                    buttons: [
                        {
                            text: 'Ver solicitudes enviadas',
                            handler: () => {
                                this.activeTab = 'requests';
                                // Forzamos el scroll o refresco si es necesario
                                this.friendState.refreshAll().subscribe();
                            }
                        },
                        {
                            text: 'Cerrar',
                            role: 'cancel'
                        }
                    ],
                    cssClass: 'app-alert'
                });
                await alert.present();
            },
            error: async (err) => {
                this.activeUserActionId = null;
                let msg = 'Error al enviar solicitud';
                if (err && err.error && err.error.message) {
                    if (err.error.message.includes('pendiente')) {
                        msg = 'Ya existe una solicitud pendiente para este usuario';
                    } else if (err.error.message.includes('amigos')) {
                        msg = 'Ya son amigos';
                    }
                }
                const toast = await this.toastController.create({
                    message: msg,
                    duration: 3000,
                    color: 'danger',
                    position: 'top',
                });
                await toast.present();
            },
        });
    }

    private refreshFriendsData(): void {
        this.friendState.refreshAll().subscribe();
    }

    private subscribeToFriends(): void {
        this.friends$
            .pipe(takeUntil(this.destroy$))
            .subscribe(friends => {
                this.allFriends = friends;
                this.filterFriends();
            });
    }

    private subscribeToFriendRelationshipState(): void {
        this.friendState.state$
            .pipe(takeUntil(this.destroy$))
            .subscribe((state) => {
                this.friendIds = new Set(state.friends.map((friend) => friend.friendId));
                this.sentRequestReceiverIds = new Set(state.sentRequests.map((request) => request.receiverId));
                this.pendingRequestSenderIds = new Set(state.pendingRequests.map((request) => request.senderId));
                this.applySearchRelationshipStatuses();
            });
    }

    private filterFriends(): void {
        if (!this.searchTerm) {
            this.filteredFriends = [...this.allFriends];
            return;
        }

        this.filteredFriends = this.allFriends.filter(friend =>
            friend.friendName.toLowerCase().includes(this.searchTerm)
            || friend.friendEmail.toLowerCase().includes(this.searchTerm),
        );
    }

    private syncTabFromQueryParams(): void {
        this.route.queryParamMap
            .pipe(takeUntil(this.destroy$))
            .subscribe((params) => {
                const tab = params.get('tab');
                if (tab === 'friends' || tab === 'requests' || tab === 'search') {
                    this.activeTab = tab;
                }
            });
    }

    private getRelationshipStatus(userId: string): SearchRelationshipStatus {
        if (this.friendIds.has(userId)) return 'friend';
        if (this.sentRequestReceiverIds.has(userId)) return 'sent';
        if (this.pendingRequestSenderIds.has(userId)) return 'received';
        return 'none';
    }

    private applySearchRelationshipStatuses(): void {
        if (!this.userSearchResults.length) return;

        this.userSearchResults = this.userSearchResults.map((user) => {
            const status = this.getRelationshipStatus(user.id);
            const subtitle =
                status === 'friend'
                    ? 'Ya son amigos'
                    : status === 'sent'
                        ? 'Solicitud enviada'
                        : status === 'received'
                            ? 'Te envió una solicitud'
                            : undefined;

            return { ...user, subtitle };
        });
    }

    private subscribeToFriendAcceptedNotifications(): void {
        this.friendState.friendRequestAccepted$
            .pipe(takeUntil(this.destroy$))
            .subscribe(async (friend) => {
                const toast = await this.toastController.create({
                    message: `${friend.friendName} acepto tu solicitud de amistad`,
                    duration: 3000,
                    color: 'success',
                    position: 'top',
                });
                await toast.present();
            });
    }
}
