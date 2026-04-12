import { Component, OnDestroy, OnInit } from '@angular/core';
import { ToastController } from '@ionic/angular';
import { Subject, switchMap, takeUntil } from 'rxjs';
import { ActivatedRoute, Router } from '@angular/router';
import { FriendState } from '../../state/friend.state';
import { UserSearchService } from '../../../infrastructure/services/user-search.service';
import { UserSearchMapper } from '../../../infrastructure/mappers/user-search.mapper';
import { Friend } from '../../../domain/entities/friend.entity';
import { UserCardAction, UserCardData } from 'src/app/shared/components/user-card/user-card.component';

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
    private userSearchSubject = new Subject<string>();

    private readonly destroy$ = new Subject<void>();

    constructor(
        private readonly friendState: FriendState,
        private readonly userSearchService: UserSearchService,
        private readonly toastController: ToastController,
        private readonly router: Router,
        private readonly route: ActivatedRoute,
    ) {}

    ngOnInit(): void {
        this.refreshFriendsData();
        this.subscribeToFriends();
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
        if (event.actionId !== 'send-request') return;

        this.friendState.sendFriendRequest(event.user.id).subscribe({
            next: async () => {
                const toast = await this.toastController.create({
                    message: 'Solicitud de amistad enviada',
                    duration: 2000,
                    color: 'success',
                    position: 'top',
                });
                await toast.present();
            },
            error: async (err) => {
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
