import { Component, OnInit } from '@angular/core';
import { ModalController } from '@ionic/angular';
import { CommunityService } from '../../../application/community.service';
import { Community } from '../../../domain/entities/community.entity';
import { CreateCommunityModalComponent } from '../../components/create-community-modal/create-community-modal.component';

@Component({
  selector: 'app-communities',
  standalone: false,
  templateUrl: './communities.page.html',
})
export class CommunitiesPage implements OnInit {
  communities: Community[] = [];
  loading = true;

  constructor(
    private communityService: CommunityService,
    private modalCtrl: ModalController
  ) {}

  ngOnInit() {
    this.loadCommunities();
  }

  ionViewWillEnter() {
    this.loadCommunities();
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

  async openCreateModal() {
    const modal = await this.modalCtrl.create({
      component: CreateCommunityModalComponent
    });
    await modal.present();
    const { data } = await modal.onDidDismiss();
    if (data) {
      this.loadCommunities();
    }
  }
}
