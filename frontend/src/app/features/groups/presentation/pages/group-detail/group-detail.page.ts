import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Friend } from '../../../../friends/domain/entities/friend.entity';
import { GetFriendsUseCase } from '../../../../friends/application/use-cases/get-friends.use-case';
import { AttendanceStatus, GroupDetail, GroupMember } from '../../../domain/entities/group.entity';
import { GroupState } from '../../state/group.state';
import { AuthState } from '../../../../auth/presentation/state/auth.state';
import { GetSportsUseCase } from '../../../../publications/application/use-cases/get-sports.use-case';
import { Sport } from '../../../../publications/domain/entities/sport.entity';
import { Subject, takeUntil } from 'rxjs';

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
    reservationInput = '';

    private readonly destroy$ = new Subject<void>();

    constructor(
        private readonly route: ActivatedRoute,
        private readonly router: Router,
        private readonly groupState: GroupState,
        private readonly authState: AuthState,
        private readonly getFriendsUseCase: GetFriendsUseCase,
        private readonly getSportsUseCase: GetSportsUseCase,
    ) { }

    ngOnInit(): void {
        this.currentUserId = this.authState.snapshot.user?.id ?? '';

        this.selectedGroup$
            .pipe(takeUntil(this.destroy$))
            .subscribe((group) => {
                this.group = group;
                this.reservationInput = group?.courtReservationId ?? '';
            });

        this.getFriendsUseCase.execute()
            .pipe(takeUntil(this.destroy$))
            .subscribe((friends) => this.friends = friends);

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

    resolveMemberName(member: GroupMember): string {
        if (member.userId === this.currentUserId) {
            return this.authState.snapshot.user?.displayName ?? 'Tú';
        }
        return this.friends.find((friend) => friend.friendId === member.userId)?.friendName ?? member.userId;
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
        const value = this.reservationInput.trim();
        this.groupState.updateReservation(this.groupId, value.length > 0 ? value : null)
            .pipe(takeUntil(this.destroy$))
            .subscribe();
    }

    resolveCurrentUserAttendanceStatus(): AttendanceStatus {
        if (!this.group) return 'PENDING';
        return this.group.members.find((member) => member.userId === this.currentUserId)?.attendanceStatus ?? 'PENDING';
    }
}
