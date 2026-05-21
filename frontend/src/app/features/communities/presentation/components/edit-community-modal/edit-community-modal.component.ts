import { Component, Input, OnInit } from '@angular/core';
import { ModalController, ToastController } from '@ionic/angular';
import { CommunityService } from '../../../application/community.service';
import { Community } from '../../../domain/entities/community.entity';

@Component({
  selector: 'app-edit-community-modal',
  standalone: false,
  templateUrl: './edit-community-modal.component.html',
})
export class EditCommunityModalComponent implements OnInit {
  @Input() community!: Community;

  name = '';
  description = '';
  privacy: 'public' | 'private' = 'public';

  currentImageUrl = '';
  selectedImageFile: File | null = null;
  imagePreviewUrl = '';
  removeImage = false;

  uploadingImage = false;
  loading = false;

  constructor(
    private modalCtrl: ModalController,
    private communityService: CommunityService,
    private toastCtrl: ToastController
  ) {}

  ngOnInit() {
    this.name = this.community.name;
    this.description = this.community.description ?? '';
    this.privacy = this.community.privacy;
    this.currentImageUrl = this.community.imageUrl ?? '';
    this.imagePreviewUrl = this.currentImageUrl;
  }

  dismiss(data?: any) {
    this.modalCtrl.dismiss(data);
  }

  onImageFileSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    this.selectedImageFile = file;
    this.removeImage = false;
    const reader = new FileReader();
    reader.onload = (e) => { this.imagePreviewUrl = e.target?.result as string; };
    reader.readAsDataURL(file);
    input.value = '';
  }

  onRemoveImage() {
    this.selectedImageFile = null;
    this.imagePreviewUrl = '';
    this.removeImage = true;
  }

  submit() {
    if (!this.name || this.name.length < 3) return;

    const doUpdate = (imageUrl?: string | null) => {
      this.loading = true;
      const payload: any = {
        name: this.name.trim(),
        description: this.description.trim(),
        privacy: this.privacy,
      };
      if (imageUrl !== undefined) {
        payload.imageUrl = imageUrl;
      } else if (this.removeImage) {
        payload.imageUrl = null;
      }

      this.communityService.updateCommunity(this.community.id, payload).subscribe({
        next: async (updated) => {
          this.loading = false;
          const toast = await this.toastCtrl.create({ message: 'Comunidad actualizada', duration: 2000, color: 'success' });
          toast.present();
          this.dismiss(updated);
        },
        error: async (err) => {
          this.loading = false;
          const msg = err.error?.error || 'Error al actualizar la comunidad';
          const toast = await this.toastCtrl.create({ message: msg, duration: 3000, color: 'danger' });
          toast.present();
        }
      });
    };

    if (this.selectedImageFile) {
      this.uploadingImage = true;
      this.communityService.uploadPostImage(this.selectedImageFile).subscribe({
        next: (res) => {
          this.uploadingImage = false;
          doUpdate(res.imageUrl);
        },
        error: async () => {
          this.uploadingImage = false;
          const toast = await this.toastCtrl.create({ message: 'Error al subir la imagen', duration: 3000, color: 'danger' });
          toast.present();
        }
      });
    } else {
      doUpdate();
    }
  }
}
