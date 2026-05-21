import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { Subject, takeUntil, map, combineLatest, of } from 'rxjs';
import { GetSportsUseCase } from '../../../../publications/application/use-cases/get-sports.use-case';
import { Sport } from '../../../../publications/domain/entities/sport.entity';
import { Group } from '../../../domain/entities/group.entity';
import { GroupState } from '../../state/group.state';
import { CreateGroupModalComponent } from '../../components/create-group-modal/create-group-modal.component';
import { ModalController } from '@ionic/angular';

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

    showOnlyActive = true;
    createForm!: FormGroup;
    isCreateModalOpen = false;

    private readonly destroy$ = new Subject<void>();

    constructor(
        private readonly groupState: GroupState,
        private readonly getSportsUseCase: GetSportsUseCase,
        private readonly fb: FormBuilder,
        private readonly router: Router,
        private readonly modalCtrl: ModalController
    ) { }

    ngOnInit(): void {
        this.createForm = this.fb.group({
            name: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(80)]],
            description: [''],
            sportId: ['', [Validators.required]],
            eventDateTime: ['', [Validators.required]],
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

    async openCreateModal() {
        const modal = await this.modalCtrl.create({
            component: CreateGroupModalComponent
        });
        await modal.present();
        const { data } = await modal.onDidDismiss();
        if (data) {
            this.groupState.loadMyGroups().pipe(takeUntil(this.destroy$)).subscribe();
        }
    }

    closeCreateModal(): void {
        // This is now handled by the modal component itself
    }

    createGroup(): void {
        // Handled in modal
    }

    openGroup(groupId: string): void {
        this.router.navigate(['/home/groups', groupId]);
    }

    isGroupActive(group: Group): boolean {
        if (!group.isActive) return false;
        const now = Date.now();
        const eventDate = new Date(group.eventDateTime).getTime();
        const threeHours = 3 * 60 * 60 * 1000;
        return now <= eventDate + threeHours;
    }

    filteredGroups(groups: Group[]): Group[] {
        if (!this.showOnlyActive) return groups;
        return groups.filter(g => this.isGroupActive(g));
    }

    toggleFilter(): void {
        this.showOnlyActive = !this.showOnlyActive;
    }

    trackByGroupId(_index: number, group: Group): string {
        return group.id;
    }

    trackBySportId(_index: number, sport: Sport): string {
        return sport.id;
    }
}
