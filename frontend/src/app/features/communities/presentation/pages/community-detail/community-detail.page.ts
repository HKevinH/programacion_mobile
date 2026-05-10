import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ToastController } from '@ionic/angular';
import { CommunityService } from '../../../application/community.service';
import { Community } from '../../../domain/entities/community.entity';
import { CommunityPost } from '../../../domain/entities/community-post.entity';

@Component({
  selector: 'app-community-detail',
  standalone: false,
  templateUrl: './community-detail.page.html',
})
export class CommunityDetailPage implements OnInit {
  communityId: string = '';
  community?: Community;
  posts: CommunityPost[] = [];
  
  loading = true;
  actionLoading = false;
  newPostContent = '';

  constructor(
    private route: ActivatedRoute,
    private communityService: CommunityService,
    private toastCtrl: ToastController
  ) {}

  ngOnInit() {
    this.communityId = this.route.snapshot.paramMap.get('id') || '';
    if (this.communityId) {
      this.loadData();
    }
  }

  loadData() {
    this.loading = true;
    this.communityService.getCommunityDetails(this.communityId).subscribe({
      next: (res) => {
        this.community = res;
        this.loading = false;
        if (this.community.myStatus === 'approved') {
          this.loadPosts();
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
      next: (res) => {
        this.posts = res;
      },
      error: (err) => console.error(err)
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

  createPost() {
    if (!this.newPostContent.trim()) return;
    this.actionLoading = true;
    this.communityService.createPost(this.communityId, this.newPostContent).subscribe({
      next: (post) => {
        this.actionLoading = false;
        this.newPostContent = '';
        if (this.community) {
           post.communityName = this.community.name;
        }
        this.posts.unshift(post);
      },
      error: async (err) => {
        this.actionLoading = false;
        const toast = await this.toastCtrl.create({
          message: 'Error al publicar',
          duration: 3000,
          color: 'danger'
        });
        toast.present();
      }
    });
  }
}
