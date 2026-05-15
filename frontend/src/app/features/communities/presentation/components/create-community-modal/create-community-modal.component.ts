import { Component } from '@angular/core';
import { ModalController, ToastController } from '@ionic/angular';
import { CommunityService } from '../../../application/community.service';

@Component({
  selector: 'app-create-community-modal',
  standalone: false,
  templateUrl: './create-community-modal.component.html',
})
export class CreateCommunityModalComponent {
  name: string = '';
  description: string = '';
  privacy: 'public' | 'private' = 'public';
  imageUrl: string = '';
  loading = false;

  constructor(
    private modalCtrl: ModalController,
    private communityService: CommunityService,
    private toastCtrl: ToastController
  ) {}

  dismiss(data?: any) {
    this.modalCtrl.dismiss(data);
  }

  submit() {
    if (!this.name || this.name.length < 3) return;

    this.loading = true;
    this.communityService.createCommunity({
      name: this.name,
      description: this.description,
      privacy: this.privacy,
      imageUrl: this.imageUrl.trim() || undefined
    }).subscribe({
      next: async (res) => {
        this.loading = false;
        const toast = await this.toastCtrl.create({
          message: 'Comunidad creada exitosamente',
          duration: 2000,
          color: 'success'
        });
        toast.present();
        this.dismiss(res);
      },
      error: async () => {
        this.loading = false;
        const toast = await this.toastCtrl.create({
          message: 'Error al crear comunidad',
          duration: 3000,
          color: 'danger'
        });
        toast.present();
      }
    });
  }
}
