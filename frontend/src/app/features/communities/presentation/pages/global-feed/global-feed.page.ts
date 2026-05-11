import { Component, OnInit } from '@angular/core';
import { CommunityService } from '../../../application/community.service';
import { CommunityPost } from '../../../domain/entities/community-post.entity';
import { ActionSheetController, ModalController } from '@ionic/angular';
import { CreateCommunityModalComponent } from '../../components/create-community-modal/create-community-modal.component';
import { CreateGroupModalComponent } from '../../../../groups/presentation/components/create-group-modal/create-group-modal.component';

@Component({
  selector: 'app-global-feed',
  standalone: false,
  templateUrl: './global-feed.page.html',
})
export class GlobalFeedPage implements OnInit {
  posts: CommunityPost[] = [];
  loading = true;

  constructor(
    private communityService: CommunityService,
    private actionSheetCtrl: ActionSheetController,
    private modalCtrl: ModalController
  ) {}

  ngOnInit() {
    this.loadFeed();
  }

  ionViewWillEnter() {
    // Reload when entering the view to get fresh posts
    this.loadFeed();
  }

  loadFeed(event?: any) {
    this.loading = !event;
    this.communityService.getFeed().subscribe({
      next: (posts) => {
        this.posts = posts;
        this.loading = false;
        if (event) event.target.complete();
      },
      error: (err) => {
        console.error('Error loading feed', err);
        this.loading = false;
        if (event) event.target.complete();
      }
    });
  }

  doRefresh(event: any) {
    this.loadFeed(event);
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
    // Communities load from feed automatically or we can trigger refresh
    if (data) this.loadFeed();
  }

  async openCreateGroupModal() {
    const modal = await this.modalCtrl.create({
      component: CreateGroupModalComponent
    });
    await modal.present();
  }

  trackByPostId(index: number, post: CommunityPost): string {
    return post.id;
  }
}
