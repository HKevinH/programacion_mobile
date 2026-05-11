import { Component, Input } from '@angular/core';
import { CommunityPost } from '../../../domain/entities/community-post.entity';

@Component({
  selector: 'app-community-post',
  standalone: false,
  template: `
    <ion-card class="app-post-card">
      <ion-card-header class="app-post-header">
        <div class="flex items-center gap-3">
          <ion-avatar class="app-post-avatar">
            <img *ngIf="post.authorImageUrl" [src]="post.authorImageUrl" />
            <div *ngIf="!post.authorImageUrl" class="app-avatar-placeholder">
              {{ getAuthorInitial() }}
            </div>
          </ion-avatar>
          <div class="flex flex-col">
            <span class="app-post-author">{{ post.authorName || 'Usuario' }}</span>
            <span class="app-post-community">en {{ post.communityName || 'Comunidad' }}</span>
          </div>
          <span class="flex-grow"></span>
          <span class="app-post-time">{{ post.createdAt | date:'shortTime' }}</span>
        </div>
      </ion-card-header>

      <ion-card-content class="app-post-content">
        <p [innerHTML]="post.content | linkify"></p>
        <div *ngIf="post.imageUrl" class="app-post-image-wrap mt-3">
            <img [src]="post.imageUrl" class="app-post-image" />
        </div>
      </ion-card-content>

      <ion-footer class="app-post-footer">
        <div class="flex items-center gap-4 px-3 py-2">
            <ion-button fill="clear" size="small" class="app-post-action">
                <ion-icon name="heart-outline" slot="icon-only"></ion-icon>
            </ion-button>
            <ion-button fill="clear" size="small" class="app-post-action">
                <ion-icon name="chatbubble-outline" slot="icon-only"></ion-icon>
            </ion-button>
            <ion-button fill="clear" size="small" class="app-post-action">
                <ion-icon name="share-social-outline" slot="icon-only"></ion-icon>
            </ion-button>
        </div>
      </ion-footer>
    </ion-card>
  `,
  styles: [`
    .app-post-card {
      margin: 12px 16px;
      border-radius: 20px;
      background: rgba(30, 30, 30, 0.6);
      backdrop-filter: blur(10px);
      border: 1px solid rgba(255, 255, 255, 0.1);
      box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
      overflow: hidden;
    }

    .app-post-header {
      padding: 12px 16px 8px;
    }

    .app-post-avatar {
      width: 40px;
      height: 40px;
      border: 2px solid var(--ion-color-primary);
      padding: 2px;
    }

    .app-avatar-placeholder {
      width: 100%;
      height: 100%;
      background: var(--ion-color-primary);
      color: white;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: bold;
      font-size: 1.1rem;
      border-radius: 50%;
    }

    .app-post-author {
      color: white;
      font-weight: 600;
      font-size: 0.95rem;
    }

    .app-post-community {
      color: rgba(255, 255, 255, 0.5);
      font-size: 0.75rem;
    }

    .app-post-time {
      color: rgba(255, 255, 255, 0.4);
      font-size: 0.7rem;
    }

    .app-post-content {
      padding: 8px 16px 16px;
      color: rgba(255, 255, 255, 0.9);
      font-size: 1rem;
      line-height: 1.5;
    }

    .app-post-image-wrap {
        border-radius: 12px;
        overflow: hidden;
        border: 1px solid rgba(255, 255, 255, 0.1);
    }

    .app-post-image {
        width: 100%;
        display: block;
        object-fit: cover;
    }

    .app-post-footer {
        background: rgba(0, 0, 0, 0.2);
        border-top: 1px solid rgba(255, 255, 255, 0.05);
    }

    .app-post-action {
        --color: rgba(255, 255, 255, 0.7);
        margin: 0;
    }
  `]
})
export class CommunityPostComponent {
  @Input() post!: CommunityPost;

  getAuthorInitial(): string {
    return this.post.authorName ? this.post.authorName.charAt(0).toUpperCase() : 'U';
  }
}
