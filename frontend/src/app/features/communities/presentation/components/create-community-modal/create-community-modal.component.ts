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
  selectedImageFile: File | null = null;
  imagePreviewUrl: string = '';
  uploadingImage = false;
  loading = false;

  constructor(
    private modalCtrl: ModalController,
    private communityService: CommunityService,
    private toastCtrl: ToastController
  ) {}

  dismiss(data?: any) {
    this.modalCtrl.dismiss(data);
  }

  onImageFileSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    this.selectedImageFile = file;
    const reader = new FileReader();
    reader.onload = (e) => { this.imagePreviewUrl = e.target?.result as string; };
    reader.readAsDataURL(file);
    input.value = '';
  }

  submit() {
    if (!this.name || this.name.length < 3) return;

    const doCreate = (imageUrl?: string) => {
      this.loading = true;
      this.communityService.createCommunity({
        name: this.name,
        description: this.description,
        privacy: this.privacy,
        imageUrl,
      }).subscribe({
        next: async (res) => {
          this.loading = false;
          const toast = await this.toastCtrl.create({ message: 'Comunidad creada exitosamente', duration: 2000, color: 'success' });
          toast.present();
          this.dismiss(res);
        },
        error: async () => {
          this.loading = false;
          const toast = await this.toastCtrl.create({ message: 'Error al crear comunidad', duration: 3000, color: 'danger' });
          toast.present();
        }
      });
    };

    if (this.selectedImageFile) {
      this.uploadingImage = true;
      this.communityService.uploadPostImage(this.selectedImageFile).subscribe({
        next: (res) => {
          this.uploadingImage = false;
          doCreate(res.imageUrl);
        },
        error: async () => {
          this.uploadingImage = false;
          const toast = await this.toastCtrl.create({ message: 'Error al subir la imagen', duration: 3000, color: 'danger' });
          toast.present();
        }
      });
    } else {
      doCreate();
    }
  }
}
