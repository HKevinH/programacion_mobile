import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AlertController, ModalController, ToastController } from '@ionic/angular';
import { CommunityService } from '../../../application/community.service';
import { Community, CommunityMember } from '../../../domain/entities/community.entity';
import { CommunityPost } from '../../../domain/entities/community-post.entity';
import { AuthState } from '../../../../../features/auth/presentation/state/auth.state';
import { EditCommunityModalComponent } from '../../../presentation/components/edit-community-modal/edit-community-modal.component';

@Component({
  selector: 'app-community-detail',
  standalone: false,
  templateUrl: './community-detail.page.html',
})
export class CommunityDetailPage implements OnInit {
  communityId: string = '';
  community?: Community;
  posts: CommunityPost[] = [];
  members: CommunityMember[] = [];
  pendingMembers: CommunityMember[] = [];

  loading = true;
  actionLoading = false;
  newPostContent = '';
  selectedImageFile: File | null = null;
  imagePreviewUrl = '';
  uploadingImage = false;
  showImageInput = false;
  showMembers = false;

  currentUserId = '';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private communityService: CommunityService,
    private toastCtrl: ToastController,
    private alertCtrl: AlertController,
    private modalCtrl: ModalController,
    private authState: AuthState
  ) {}

  ngOnInit() {
    this.currentUserId = this.authState.snapshot.user?.id ?? '';
    this.communityId = this.route.snapshot.paramMap.get('id') || '';
    if (this.communityId) {
      this.loadData();
    }
  }

  get isAdmin(): boolean {
    return this.community?.myRole === 'admin';
  }

  loadData() {
    this.loading = true;
    this.communityService.getCommunityDetails(this.communityId).subscribe({
      next: (res) => {
        this.community = res;
        this.loading = false;
        if (this.community.myStatus === 'approved') {
          this.loadPosts();
          this.loadMembers();
          if (this.isAdmin) {
            this.loadPendingMembers();
          }
        }
      },
      error: (err) => {
        console.error(err);
        this.loading = false;
      }
    });
  }

  loadPosts() {
    this.communityService.getCommunityPosts(this.communityId).subscribe({
      next: (res) => { this.posts = res; },
      error: (err) => console.error(err)
    });
  }

  loadMembers() {
    this.communityService.getMembers(this.communityId).subscribe({
      next: (res) => { this.members = res; },
      error: (err) => console.error(err)
    });
  }

  loadPendingMembers() {
    this.communityService.getPendingMembers(this.communityId).subscribe({
      next: (res) => { this.pendingMembers = res; },
      error: () => {}
    });
  }

  join() {
    this.actionLoading = true;
    this.communityService.joinCommunity(this.communityId).subscribe({
      next: async (res) => {
        this.actionLoading = false;
        if (this.community) {
          this.community.myStatus = res.status as 'pending' | 'approved';
          this.community.myRole = 'member';
          if (res.status === 'approved') {
            this.community.membersCount = (this.community.membersCount || 0) + 1;
            this.loadPosts();
            this.loadMembers();
          }
        }
        const toast = await this.toastCtrl.create({
          message: res.status === 'pending' ? 'Solicitud enviada' : 'Te has unido a la comunidad',
          duration: 2000,
          color: 'success'
        });
        toast.present();
      },
      error: async (err) => {
        this.actionLoading = false;
        const toast = await this.toastCtrl.create({
          message: err.error?.error || 'Error al unirse',
          duration: 3000,
          color: 'danger'
        });
        toast.present();
      }
    });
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

  createPost() {
    if (!this.newPostContent.trim()) return;
    this.actionLoading = true;

    const doCreate = (imageUrl?: string) => {
      this.communityService.createPost(this.communityId, this.newPostContent, imageUrl).subscribe({
        next: (post) => {
          this.actionLoading = false;
          this.newPostContent = '';
          this.selectedImageFile = null;
          this.imagePreviewUrl = '';
          this.showImageInput = false;
          if (this.community) {
            post.communityName = this.community.name;
          }
          this.posts.unshift(post);
        },
        error: async () => {
          this.actionLoading = false;
          const toast = await this.toastCtrl.create({ message: 'Error al publicar', duration: 3000, color: 'danger' });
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
          this.actionLoading = false;
          const toast = await this.toastCtrl.create({ message: 'Error al subir la imagen', duration: 3000, color: 'danger' });
          toast.present();
        }
      });
    } else {
      doCreate();
    }
  }

  async deletePost(postId: string) {
    const alert = await this.alertCtrl.create({
      header: 'Eliminar publicación',
      message: '¿Estás seguro de que deseas eliminar esta publicación?',
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Eliminar',
          role: 'destructive',
          handler: () => {
            this.communityService.deletePost(this.communityId, postId).subscribe({
              next: async () => {
                this.posts = this.posts.filter(p => p.id !== postId);
                const toast = await this.toastCtrl.create({ message: 'Publicación eliminada', duration: 2000, color: 'success' });
                toast.present();
              },
              error: async () => {
                const toast = await this.toastCtrl.create({ message: 'Error al eliminar', duration: 3000, color: 'danger' });
                toast.present();
              }
            });
          }
        }
      ]
    });
    await alert.present();
  }

  canDeletePost(post: CommunityPost): boolean {
    return this.isAdmin || post.authorId === this.currentUserId;
  }

  async approveRequest(member: CommunityMember) {
    this.communityService.approveJoinRequest(this.communityId, member.id).subscribe({
      next: async () => {
        this.pendingMembers = this.pendingMembers.filter(m => m.id !== member.id);
        if (this.community) {
          this.community.membersCount = (this.community.membersCount || 0) + 1;
        }
        this.loadMembers();
        const toast = await this.toastCtrl.create({ message: 'Solicitud aprobada', duration: 2000, color: 'success' });
        toast.present();
      },
      error: async () => {
        const toast = await this.toastCtrl.create({ message: 'Error al aprobar', duration: 3000, color: 'danger' });
        toast.present();
      }
    });
  }

  toggleImageInput() {
    this.showImageInput = !this.showImageInput;
    if (!this.showImageInput) {
      this.selectedImageFile = null;
      this.imagePreviewUrl = '';
    }
  }

  toggleMembers() {
    this.showMembers = !this.showMembers;
  }

  async leave() {
    const alert = await this.alertCtrl.create({
      header: 'Salir de la comunidad',
      message: '¿Estás seguro de que deseas salir de esta comunidad?',
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Salir',
          role: 'destructive',
          handler: () => {
            this.actionLoading = true;
            this.communityService.leaveCommunity(this.communityId).subscribe({
              next: async () => {
                this.actionLoading = false;
                const toast = await this.toastCtrl.create({ message: 'Saliste de la comunidad', duration: 2000, color: 'success' });
                toast.present();
                this.router.navigate(['/home/communities']);
              },
              error: async (err) => {
                this.actionLoading = false;
                const isOnlyAdmin = err?.error?.error === 'ONLY_ADMIN';
                const message = isOnlyAdmin
                  ? 'Eres el único administrador. Asigna otro admin antes de salir.'
                  : 'No se pudo salir de la comunidad';
                const toast = await this.toastCtrl.create({ message, duration: 3500, color: 'danger' });
                toast.present();
              }
            });
          }
        }
      ]
    });
    await alert.present();
  }

  async openEditModal() {
    if (!this.community) return;
    const modal = await this.modalCtrl.create({
      component: EditCommunityModalComponent,
      componentProps: { community: this.community },
    });
    await modal.present();
    const { data } = await modal.onDidDismiss();
    if (data) {
      this.community = { ...this.community, ...data };
    }
  }
}
