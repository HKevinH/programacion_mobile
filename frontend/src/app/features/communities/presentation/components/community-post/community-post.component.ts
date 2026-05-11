import { Component, Input } from '@angular/core';
import { CommunityPost } from '../../../domain/entities/community-post.entity';

@Component({
  selector: 'app-community-post',
  standalone: false,
  template: `
    <div class="app-post-card">
      <div class="app-post-header">
        <div style="display: flex; align-items: center; gap: 12px;">
          <ion-avatar class="app-post-avatar">
            <img *ngIf="post.authorImageUrl" [src]="post.authorImageUrl" />
            <div *ngIf="!post.authorImageUrl" class="app-avatar-placeholder">
              {{ getAuthorInitial() }}
            </div>
          </ion-avatar>
          <div style="display: flex; flex-direction: column;">
            <span class="app-post-author">{{ post.authorName || 'Usuario' }}</span>
            <span class="app-post-community">en {{ post.communityName || 'Comunidad' }}</span>
          </div>
          <span class="flex-grow"></span>
          <span class="app-post-time">{{ post.createdAt | date:'shortTime' }}</span>
        </div>
      </div>

      <div class="app-post-content">
        <p [innerHTML]="post.content | linkify"></p>
        <div *ngIf="post.imageUrl" class="app-post-image-wrap mt-3">
            <img [src]="post.imageUrl" class="app-post-image" />
        </div>
      </div>

      <div class="app-post-footer">
        <div style="display: flex; align-items: center; gap: 16px; padding: 8px 12px;">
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
      </div>
    </div>
  `,
  styles: [`
    .app-post-card {
      margin: 12px 0;
      border-radius: 16px;
      background: var(--app-surface);
      border: 1px solid var(--app-border);
      box-shadow: var(--app-shadow-soft);
      overflow: hidden;
    }

    .app-post-header {
      padding: 12px 16px 8px;
    }

    .app-post-avatar {
      width: 40px;
      height: 40px;
      border: 1.5px solid var(--ion-color-primary);
      padding: 1.5px;
    }

    .app-avatar-placeholder {
      width: 100%;
      height: 100%;
      background: var(--app-gradient-primary);
      color: white;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: bold;
      font-size: 1.1rem;
      border-radius: 50%;
    }

    .app-post-author {
      color: var(--app-text-primary);
      font-weight: 600;
      font-size: 0.95rem;
    }

    .app-post-community {
      color: var(--app-text-secondary);
      font-size: 0.75rem;
    }

    .app-post-time {
      color: var(--app-text-muted);
      font-size: 0.7rem;
    }

    .app-post-content {
      padding: 8px 16px 16px;
      color: var(--app-text-primary);
      font-size: 0.95rem;
      line-height: 1.5;
    }

    .app-post-image-wrap {
        border-radius: 12px;
        overflow: hidden;
        border: 1px solid var(--app-border);
    }

    .app-post-image {
        width: 100%;
        display: block;
        object-fit: cover;
    }

    .app-post-footer {
        background: rgba(var(--ion-color-step-100-rgb), 0.3);
        border-top: 1px solid var(--app-border);
    }

    .app-post-action {
        --color: var(--app-text-secondary);
        margin: 0;
        height: 32px;
    }
  `]
})
export class CommunityPostComponent {
  @Input() post!: CommunityPost;

  getAuthorInitial(): string {
    return this.post.authorName ? this.post.authorName.charAt(0).toUpperCase() : 'U';
  }
}
