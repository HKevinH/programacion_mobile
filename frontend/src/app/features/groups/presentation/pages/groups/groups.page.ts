import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { GetSportsUseCase } from '../../../../publications/application/use-cases/get-sports.use-case';
import { Sport } from '../../../../publications/domain/entities/sport.entity';
import { Group } from '../../../domain/entities/group.entity';
import { GroupState } from '../../state/group.state';

@Component({
    selector: 'app-groups',
    templateUrl: './groups.page.html',
    styleUrls: ['./groups.page.scss'],
    standalone: false,
})
export class GroupsPage implements OnInit, OnDestroy {
    readonly groups$ = this.groupState.groups$;
    readonly isLoading$ = this.groupState.isLoading$;
    readonly error$ = this.groupState.error$;
    readonly sports$ = this.getSportsUseCase.execute();

    createForm!: FormGroup;
    isCreateModalOpen = false;

    private readonly destroy$ = new Subject<void>();

    constructor(
        private readonly groupState: GroupState,
        private readonly getSportsUseCase: GetSportsUseCase,
        private readonly fb: FormBuilder,
        private readonly router: Router,
    ) { }

    ngOnInit(): void {
        this.createForm = this.fb.group({
            name: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(80)]],
            description: [''],
            sportId: ['', [Validators.required]],
            eventDateTime: ['', [Validators.required]],
            courtReservationId: [''],
        });

        this.groupState.loadMyGroups().pipe(takeUntil(this.destroy$)).subscribe();
    }

    ionViewWillEnter(): void {
        this.groupState.loadMyGroups().pipe(takeUntil(this.destroy$)).subscribe();
    }

    ngOnDestroy(): void {
        this.destroy$.next();
        this.destroy$.complete();
    }

    openCreateModal(): void {
        this.isCreateModalOpen = true;
        this.groupState.clearMessages();
    }

    closeCreateModal(): void {
        this.isCreateModalOpen = false;
        this.createForm.reset();
    }

    createGroup(): void {
        if (this.createForm.invalid) {
            this.createForm.markAllAsTouched();
            return;
        }

        const { name, description, sportId, eventDateTime, courtReservationId } = this.createForm.value;
        this.groupState
            .createGroup({
                name,
                description: description?.trim() || undefined,
                sportId,
                eventDateTime: new Date(eventDateTime).toISOString(),
                courtReservationId: courtReservationId?.trim() ? courtReservationId.trim() : null,
            })
            .pipe(takeUntil(this.destroy$))
            .subscribe({
                next: () => this.closeCreateModal(),
            });
    }

    openGroup(groupId: string): void {
        this.router.navigate(['/home/groups', groupId]);
    }

    trackByGroupId(_index: number, group: Group): string {
        return group.id;
    }

    trackBySportId(_index: number, sport: Sport): string {
        return sport.id;
    }
}
