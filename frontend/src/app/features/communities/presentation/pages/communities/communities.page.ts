import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { Router } from '@angular/router';
import { ActionSheetController, ModalController } from '@ionic/angular';
import { CommunityService } from '../../../application/community.service';
import { Community } from '../../../domain/entities/community.entity';
import { CreateCommunityModalComponent } from '../../components/create-community-modal/create-community-modal.component';
import { CreateGroupModalComponent } from '../../../../groups/presentation/components/create-group-modal/create-group-modal.component';
import { GroupState } from '../../../../groups/presentation/state/group.state';
import { GetSportsUseCase } from '../../../../publications/application/use-cases/get-sports.use-case';
import { Subject, takeUntil, of } from 'rxjs';
import { catchError } from 'rxjs/operators';

@Component({
  selector: 'app-communities',
  standalone: false,
  templateUrl: './communities.page.html',
})
export class CommunitiesPage implements OnInit {
  communities: Community[] = [];
  loading = true;
  selectedSegment: 'communities' | 'groups' = 'communities';
  
  readonly groups$ = this.groupState.groups$;
  readonly isLoadingGroups$ = this.groupState.isLoading$;
  readonly sports$ = this.getSportsUseCase.execute().pipe(
    catchError(() => of([]))
  );
  private destroy$ = new Subject<void>();

  constructor(
    private communityService: CommunityService,
    private groupState: GroupState,
    private getSportsUseCase: GetSportsUseCase,
    private modalCtrl: ModalController,
    private actionSheetCtrl: ActionSheetController,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.loadCommunities();
  }

  ionViewWillEnter() {
    this.loadCommunities();
    this.groupState.loadMyGroups().pipe(takeUntil(this.destroy$)).subscribe();
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  segmentChanged(value: string) {
    this.selectedSegment = value as any;
    this.cdr.detectChanges();
  }

  openGroup(groupId: string) {
    this.router.navigate(['/home/groups', groupId]);
  }

  loadCommunities(query?: string) {
    this.loading = true;
    this.communityService.getCommunities(query).subscribe({
      next: (res) => {
        this.communities = res;
        this.loading = false;
      },
      error: (err) => {
        console.error(err);
        this.loading = false;
      }
    });
  }

  onSearch(event: any) {
    const query = event.target.value;
    this.loadCommunities(query);
  }

  doRefresh(event: any) {
    this.communityService.getCommunities().subscribe({
      next: (res) => {
        this.communities = res;
        event.target.complete();
      },
      error: (err) => {
        console.error(err);
        event.target.complete();
      }
    });
  }

  async openCreateMenu() {
    const actionSheet = await this.actionSheetCtrl.create({
      header: '¿Qué deseas crear?',
      cssClass: 'app-action-sheet',
      buttons: [
        {
          text: 'Nueva Comunidad',
          icon: 'people-outline',
          handler: () => {
            this.openCreateCommunityModal();
          }
        },
        {
          text: 'Nuevo Grupo Deportivo',
          icon: 'trophy-outline',
          handler: () => {
            this.openCreateGroupModal();
          }
        },
        {
          text: 'Cancelar',
          icon: 'close',
          role: 'cancel'
        }
      ]
    });
    await actionSheet.present();
  }

  async openCreateCommunityModal() {
    const modal = await this.modalCtrl.create({
      component: CreateCommunityModalComponent
    });
    await modal.present();
    const { data } = await modal.onDidDismiss();
    if (data) {
      this.loadCommunities();
    }
  }

  async openCreateGroupModal() {
    const modal = await this.modalCtrl.create({
      component: CreateGroupModalComponent
    });
    await modal.present();
    const { data } = await modal.onDidDismiss();
    // If we wanted to refresh a group list here, we would
  }
}
