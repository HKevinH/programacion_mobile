import { Injectable } from '@angular/core';
import { BehaviorSubject, EMPTY, Observable } from 'rxjs';
import { catchError, finalize, tap } from 'rxjs/operators';
import { CreateGroupUseCase } from '../../application/use-cases/create-group.use-case';
import { GetGroupByIdUseCase } from '../../application/use-cases/get-group-by-id.use-case';
import { GetMyGroupsUseCase } from '../../application/use-cases/get-my-groups.use-case';
import { AddGroupMemberUseCase } from '../../application/use-cases/add-group-member.use-case';
import { RemoveGroupMemberUseCase } from '../../application/use-cases/remove-group-member.use-case';
import { UpdateGroupAttendanceUseCase } from '../../application/use-cases/update-group-attendance.use-case';
import { UpdateGroupReservationUseCase } from '../../application/use-cases/update-group-reservation.use-case';
import { Group, GroupDetail, GroupMember } from '../../domain/entities/group.entity';
import { CreateGroupParams } from '../../domain/repositories/group.repository';

export interface GroupStateModel {
    readonly groups: Group[];
    readonly selectedGroup: GroupDetail | null;
    readonly isLoading: boolean;
    readonly error: string | null;
    readonly successMessage: string | null;
}

const initialState: GroupStateModel = {
    groups: [],
    selectedGroup: null,
    isLoading: false,
    error: null,
    successMessage: null,
};

@Injectable({
    providedIn: 'root',
})
export class GroupState {
    private readonly stateSubject = new BehaviorSubject<GroupStateModel>(initialState);
    readonly state$ = this.stateSubject.asObservable();

    readonly groups$: Observable<Group[]> = new Observable((subscriber) => {
        this.state$.subscribe((state) => subscriber.next(state.groups));
    });

    readonly selectedGroup$: Observable<GroupDetail | null> = new Observable((subscriber) => {
        this.state$.subscribe((state) => subscriber.next(state.selectedGroup));
    });

    readonly isLoading$: Observable<boolean> = new Observable((subscriber) => {
        this.state$.subscribe((state) => subscriber.next(state.isLoading));
    });

    readonly error$: Observable<string | null> = new Observable((subscriber) => {
        this.state$.subscribe((state) => subscriber.next(state.error));
    });

    readonly successMessage$: Observable<string | null> = new Observable((subscriber) => {
        this.state$.subscribe((state) => subscriber.next(state.successMessage));
    });

    constructor(
        private readonly createGroupUseCase: CreateGroupUseCase,
        private readonly getMyGroupsUseCase: GetMyGroupsUseCase,
        private readonly getGroupByIdUseCase: GetGroupByIdUseCase,
        private readonly addGroupMemberUseCase: AddGroupMemberUseCase,
        private readonly removeGroupMemberUseCase: RemoveGroupMemberUseCase,
        private readonly updateGroupAttendanceUseCase: UpdateGroupAttendanceUseCase,
        private readonly updateGroupReservationUseCase: UpdateGroupReservationUseCase,
    ) { }

    get snapshot(): GroupStateModel {
        return this.stateSubject.value;
    }

    loadMyGroups(limit: number = 30): Observable<Group[]> {
        this.patchState({ isLoading: true, error: null });
        return this.getMyGroupsUseCase.execute(limit).pipe(
            tap((groups) => this.patchState({ groups })),
            catchError((err) => {
                this.patchState({ error: this.extractError(err) });
                return EMPTY;
            }),
            finalize(() => this.patchState({ isLoading: false })),
        );
    }

    loadGroupDetail(groupId: string): Observable<GroupDetail> {
        this.patchState({ isLoading: true, error: null, successMessage: null });
        return this.getGroupByIdUseCase.execute(groupId).pipe(
            tap((selectedGroup) => this.patchState({ selectedGroup })),
            catchError((err) => {
                this.patchState({ error: this.extractError(err) });
                return EMPTY;
            }),
            finalize(() => this.patchState({ isLoading: false })),
        );
    }

    createGroup(params: CreateGroupParams): Observable<Group> {
        this.patchState({ isLoading: true, error: null, successMessage: null });
        return this.createGroupUseCase.execute(params).pipe(
            tap((group) => {
                this.patchState({
                    groups: [group, ...this.snapshot.groups.filter((item) => item.id !== group.id)],
                    successMessage: 'Grupo creado correctamente',
                });
            }),
            catchError((err) => {
                this.patchState({ error: this.extractError(err) });
                throw err;
            }),
            finalize(() => this.patchState({ isLoading: false })),
        );
    }

    addMember(groupId: string, userId: string): Observable<GroupMember> {
        this.patchState({ isLoading: true, error: null, successMessage: null });
        return this.addGroupMemberUseCase.execute(groupId, userId).pipe(
            tap((member) => {
                const selected = this.snapshot.selectedGroup;
                if (!selected || selected.id !== groupId) {
                    return;
                }

                this.patchState({
                    selectedGroup: {
                        ...selected,
                        members: [...selected.members, member],
                        updatedAt: new Date(),
                    },
                    successMessage: 'Miembro agregado',
                });
            }),
            tap(() => this.loadMyGroups().subscribe()),
            catchError((err) => {
                this.patchState({ error: this.extractError(err) });
                throw err;
            }),
            finalize(() => this.patchState({ isLoading: false })),
        );
    }

    removeMember(groupId: string, userId: string): Observable<void> {
        this.patchState({ isLoading: true, error: null, successMessage: null });
        return this.removeGroupMemberUseCase.execute(groupId, userId).pipe(
            tap(() => {
                const selected = this.snapshot.selectedGroup;
                if (!selected || selected.id !== groupId) {
                    return;
                }
                this.patchState({
                    selectedGroup: {
                        ...selected,
                        members: selected.members.filter((member) => member.userId !== userId),
                        updatedAt: new Date(),
                    },
                    successMessage: 'Miembro removido',
                });
            }),
            tap(() => this.loadMyGroups().subscribe()),
            catchError((err) => {
                this.patchState({ error: this.extractError(err) });
                throw err;
            }),
            finalize(() => this.patchState({ isLoading: false })),
        );
    }

    updateAttendance(groupId: string, attendanceStatus: GroupMember['attendanceStatus']): Observable<GroupMember> {
        this.patchState({ isLoading: true, error: null, successMessage: null });
        return this.updateGroupAttendanceUseCase.execute(groupId, attendanceStatus).pipe(
            tap((updatedMember) => {
                const selected = this.snapshot.selectedGroup;
                if (!selected || selected.id !== groupId) {
                    return;
                }

                this.patchState({
                    selectedGroup: {
                        ...selected,
                        members: selected.members.map((member) =>
                            member.userId === updatedMember.userId ? updatedMember : member,
                        ),
                        updatedAt: new Date(),
                    },
                    successMessage: 'Asistencia actualizada',
                });
            }),
            tap(() => this.loadMyGroups().subscribe()),
            catchError((err) => {
                this.patchState({ error: this.extractError(err) });
                throw err;
            }),
            finalize(() => this.patchState({ isLoading: false })),
        );
    }

    updateReservation(groupId: string, reservationId: string | null, courtId?: string | null): Observable<Group> {
        this.patchState({ isLoading: true, error: null, successMessage: null });
        return this.updateGroupReservationUseCase.execute(groupId, reservationId, courtId).pipe(
            tap((updatedGroup) => {
                const groups = this.snapshot.groups.map((group) =>
                    group.id === groupId ? { ...group, ...updatedGroup } : group,
                );
                const selected = this.snapshot.selectedGroup;

                this.patchState({
                    groups,
                    selectedGroup: selected && selected.id === groupId
                        ? {
                            ...selected,
                            courtReservationId: updatedGroup.courtReservationId,
                            reservationSummary: updatedGroup.reservationSummary,
                            updatedAt: updatedGroup.updatedAt,
                        }
                        : selected,
                    successMessage: 'Reserva actualizada',
                });
            }),
            catchError((err) => {
                this.patchState({ error: this.extractError(err) });
                throw err;
            }),
            finalize(() => this.patchState({ isLoading: false })),
        );
    }

    clearMessages(): void {
        this.patchState({ error: null, successMessage: null });
    }

    clearSelectedGroup(): void {
        this.patchState({ selectedGroup: null });
    }

    private patchState(patch: Partial<GroupStateModel>): void {
        this.stateSubject.next({ ...this.snapshot, ...patch });
    }

    private extractError(err: unknown): string {
        if (err instanceof Error) {
            return err.message;
        }
        if (typeof err === 'object' && err !== null && 'error' in err) {
            const typed = err as { error?: { message?: string } };
            return typed.error?.message ?? 'Error desconocido';
        }
        return 'Error desconocido';
    }
}
