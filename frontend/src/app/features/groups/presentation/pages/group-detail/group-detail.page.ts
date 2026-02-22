import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { GetFriendsUseCase } from '../../../../friends/application/use-cases/get-friends.use-case';
import { Friend } from '../../../../friends/domain/entities/friend.entity';
import { AuthState } from '../../../../auth/presentation/state/auth.state';
import { GetSportsUseCase } from '../../../../publications/application/use-cases/get-sports.use-case';
import { GetMyReservationsUseCase } from '../../../../publications/application/use-cases/get-my-reservations.use-case';
import { CourtReservation } from '../../../../publications/domain/entities/court.entity';
import { Sport } from '../../../../publications/domain/entities/sport.entity';
import { AttendanceStatus, GroupDetail, GroupMember } from '../../../domain/entities/group.entity';
import { GroupState } from '../../state/group.state';

@Component({
    selector: 'app-group-detail',
    templateUrl: './group-detail.page.html',
    styleUrls: ['./group-detail.page.scss'],
    standalone: false,
})
export class GroupDetailPage implements OnInit, OnDestroy {
    readonly selectedGroup$ = this.groupState.selectedGroup$;
    readonly isLoading$ = this.groupState.isLoading$;
    readonly error$ = this.groupState.error$;
    readonly successMessage$ = this.groupState.successMessage$;
    readonly sports$ = this.getSportsUseCase.execute();

    group: GroupDetail | null = null;
    groupId = '';
    currentUserId = '';
    friends: Friend[] = [];
    myReservations: CourtReservation[] = [];
    selectedReservationId = '';
    selectedReservationCourtId: string | null = null;
    loadingReservations = false;
    isReservationEditorOpen = false;

    private readonly destroy$ = new Subject<void>();

    constructor(
        private readonly route: ActivatedRoute,
        private readonly router: Router,
        private readonly groupState: GroupState,
        private readonly authState: AuthState,
        private readonly getFriendsUseCase: GetFriendsUseCase,
        private readonly getSportsUseCase: GetSportsUseCase,
        private readonly getMyReservationsUseCase: GetMyReservationsUseCase,
    ) { }

    ngOnInit(): void {
        this.currentUserId = this.authState.snapshot.user?.id ?? '';

        this.selectedGroup$
            .pipe(takeUntil(this.destroy$))
            .subscribe((group) => {
                this.group = group;
                this.selectedReservationId = group?.courtReservationId ?? '';
                const selectedReservation = this.myReservations.find((reservation) => reservation.id === this.selectedReservationId);
                this.selectedReservationCourtId = selectedReservation?.courtId ?? null;
            });

        this.getFriendsUseCase.execute()
            .pipe(takeUntil(this.destroy$))
            .subscribe((friends) => this.friends = friends);

        this.loadMyReservations();

        this.route.paramMap
            .pipe(takeUntil(this.destroy$))
            .subscribe((params) => {
                this.groupId = params.get('id') ?? '';
                if (!this.groupId) return;
                this.groupState.loadGroupDetail(this.groupId).pipe(takeUntil(this.destroy$)).subscribe();
            });
    }

    ionViewWillEnter(): void {
        if (!this.groupId) return;
        this.groupState.loadGroupDetail(this.groupId).pipe(takeUntil(this.destroy$)).subscribe();
    }

    ngOnDestroy(): void {
        this.groupState.clearSelectedGroup();
        this.destroy$.next();
        this.destroy$.complete();
    }

    goBack(): void {
        this.router.navigate(['/home/groups']);
    }

    get isAdmin(): boolean {
        if (!this.group) return false;
        return this.group.members.some((member) => member.userId === this.currentUserId && member.role === 'ADMIN');
    }

    get memberIds(): string[] {
        return this.group?.members.map((member) => member.userId) ?? [];
    }

    resolveSportName(sports: Sport[]): string {
        if (!this.group) return 'Deporte';
        return sports.find((sport) => sport.id === this.group?.sportId)?.name ?? 'Deporte';
    }

    resolveSportEmoji(sports: Sport[]): string {
        if (!this.group) return '🏅';

        const sport = sports.find((item) => item.id === this.group?.sportId);
        if (!sport) return '🏅';

        const byIconKey = this.resolveSportEmojiFromIconKey(sport.iconKey);
        if (byIconKey) return byIconKey;

        const byName = this.resolveSportEmojiFromName(sport.name);
        if (byName) return byName;

        return '🏅';
    }

    resolveMemberName(member: GroupMember): string {
        if (member.userId === this.currentUserId) {
            return this.authState.snapshot.user?.displayName ?? 'Tu';
        }
        return this.friends.find((friend) => friend.friendId === member.userId)?.friendName ?? member.userId;
    }

    resolveMemberPhoto(member: GroupMember): string | null {
        if (member.userId === this.currentUserId) {
            return this.authState.snapshot.user?.photoUrl ?? null;
        }
        return this.friends.find((friend) => friend.friendId === member.userId)?.friendPhotoUrl ?? null;
    }

    resolveRoleLabel(role: GroupMember['role']): string {
        return role === 'ADMIN' ? 'Administrador' : 'Miembro';
    }

    resolveCreatorName(): string {
        if (!this.group) return 'Sin definir';
        const creator = this.group.members.find((member) => member.userId === this.group?.createdBy);
        if (!creator) return this.group.createdBy;
        return this.resolveMemberName(creator);
    }

    resolveCreatorPhoto(): string | null {
        if (!this.group) return null;
        const creator = this.group.members.find((member) => member.userId === this.group?.createdBy);
        if (!creator) return null;
        return this.resolveMemberPhoto(creator);
    }

    resolveGroupLifecycleLabel(): string {
        if (!this.group) return 'Pendiente';

        if (!this.group.isActive) return 'Finalizado';

        const now = Date.now();
        const eventDate = new Date(this.group.eventDateTime).getTime();
        const threeHours = 3 * 60 * 60 * 1000;

        if (now < eventDate) return 'Proximo';
        if (now <= eventDate + threeHours) return 'Activo';
        return 'Finalizado';
    }

    resolveGroupLifecycleColor(): string {
        const status = this.resolveGroupLifecycleLabel();
        if (status === 'Activo') return 'success';
        if (status === 'Finalizado') return 'medium';
        return 'warning';
    }

    resolveGroupLifecycleClass(): string {
        const status = this.resolveGroupLifecycleLabel();
        if (status === 'Activo') return 'group-status--active';
        if (status === 'Finalizado') return 'group-status--finished';
        return 'group-status--upcoming';
    }

    hasReservation(): boolean {
        return Boolean(this.group?.courtReservationId);
    }

    toggleReservationEditor(): void {
        this.isReservationEditorOpen = !this.isReservationEditorOpen;
        if (!this.isReservationEditorOpen) {
            return;
        }

        this.selectedReservationId = this.group?.courtReservationId ?? '';
        const selectedReservation = this.myReservations.find((reservation) => reservation.id === this.selectedReservationId);
        this.selectedReservationCourtId = selectedReservation?.courtId ?? null;
    }

    onAddMember(userId: string): void {
        if (!this.groupId) return;
        this.groupState.addMember(this.groupId, userId)
            .pipe(takeUntil(this.destroy$))
            .subscribe({
                next: () => this.groupState.loadGroupDetail(this.groupId).pipe(takeUntil(this.destroy$)).subscribe(),
            });
    }

    onRemoveMember(userId: string): void {
        if (!this.groupId || !this.isAdmin) return;
        this.groupState.removeMember(this.groupId, userId)
            .pipe(takeUntil(this.destroy$))
            .subscribe({
                next: () => this.groupState.loadGroupDetail(this.groupId).pipe(takeUntil(this.destroy$)).subscribe(),
            });
    }

    onUpdateAttendance(status: AttendanceStatus): void {
        if (!this.groupId) return;
        this.groupState.updateAttendance(this.groupId, status)
            .pipe(takeUntil(this.destroy$))
            .subscribe();
    }

    onUpdateReservation(): void {
        if (!this.groupId || !this.isAdmin) return;
        const value = this.selectedReservationId.trim();
        this.groupState.updateReservation(
            this.groupId,
            value.length > 0 ? value : null,
            value.length > 0 ? this.selectedReservationCourtId : null,
        )
            .pipe(takeUntil(this.destroy$))
            .subscribe({
                next: () => {
                    this.isReservationEditorOpen = false;
                    this.groupState.loadGroupDetail(this.groupId).pipe(takeUntil(this.destroy$)).subscribe();
                },
            });
    }

    onReservationSelected(value: string | null | undefined): void {
        this.selectedReservationId = value ?? '';
        const selectedReservation = this.myReservations.find((reservation) => reservation.id === this.selectedReservationId);
        this.selectedReservationCourtId = selectedReservation?.courtId ?? null;
    }

    reservationDisplayLabel(reservation: CourtReservation): string {
        const date = reservation.startAt.toLocaleDateString();
        const time = reservation.startAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        return `${reservation.courtName ?? reservation.courtId} · ${date} ${time}`;
    }

    resolveCurrentUserAttendanceStatus(): AttendanceStatus {
        if (!this.group) return 'PENDING';
        return this.group.members.find((member) => member.userId === this.currentUserId)?.attendanceStatus ?? 'PENDING';
    }

    private loadMyReservations(): void {
        this.loadingReservations = true;
        this.getMyReservationsUseCase.execute()
            .pipe(takeUntil(this.destroy$))
            .subscribe({
                next: (reservations) => {
                    const now = Date.now();
                    this.myReservations = reservations.filter((reservation) => {
                        if (reservation.status === 'cancelled') {
                            return false;
                        }
                        return reservation.endAt.getTime() > now;
                    });
                    const selectedReservation = this.myReservations.find((reservation) => reservation.id === this.selectedReservationId);
                    this.selectedReservationCourtId = selectedReservation?.courtId ?? null;
                    this.loadingReservations = false;
                },
                error: () => {
                    this.myReservations = [];
                    this.loadingReservations = false;
                },
            });
    }

    private resolveSportEmojiFromIconKey(iconKey: string | null | undefined): string | null {
        const key = (iconKey ?? '').trim().toLowerCase();
        if (!key) return null;

        const iconMap: Record<string, string> = {
            'football-outline': '⚽',
            'basketball-outline': '🏀',
            'tennisball-outline': '🎾',
            'baseball-outline': '⚾',
            'american-football-outline': '🏈',
            'barbell-outline': '🏋️',
            'bicycle-outline': '🚴',
            'walk-outline': '🏃',
            'water-outline': '🏊',
            'boat-outline': '🚣',
            'golf-outline': '⛳',
            'medal-outline': '🏅',
        };

        return iconMap[key] ?? null;
    }

    private resolveSportEmojiFromName(name: string | null | undefined): string | null {
        const normalized = (name ?? '')
            .toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .trim();

        if (!normalized) return null;

        if (normalized.includes('padel') || normalized.includes('paddle') || normalized.includes('tenis')) return '🎾';
        if (normalized.includes('futbol') || normalized.includes('soccer')) return '⚽';
        if (normalized.includes('basket')) return '🏀';
        if (normalized.includes('volei') || normalized.includes('voley') || normalized.includes('volley')) return '🏐';
        if (normalized.includes('ping pong') || normalized.includes('tenis de mesa') || normalized.includes('table tennis')) return '🏓';
        if (normalized.includes('baseball') || normalized.includes('beisbol')) return '⚾';
        if (normalized.includes('football americano') || normalized.includes('americano')) return '🏈';
        if (normalized.includes('natacion')) return '🏊';
        if (normalized.includes('ciclismo')) return '🚴';
        if (normalized.includes('running') || normalized.includes('correr')) return '🏃';
        if (normalized.includes('golf')) return '⛳';
        if (normalized.includes('box')) return '🥊';

        return null;
    }
}
