import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { CommunityPost, CommunityComment } from '../../../domain/entities/community-post.entity';
import { CommunityService } from '../../../application/community.service';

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
            <span class="app-post-community" *ngIf="post.communityName">en {{ post.communityName }}</span>
          </div>
          <span class="flex-grow"></span>
          <span class="app-post-time">{{ formatPostDate(post.createdAt) }}</span>
          <ion-button *ngIf="canDelete" fill="clear" size="small" color="danger" (click)="onDelete()" class="app-post-action" style="margin: 0;">
            <ion-icon name="trash-outline" slot="icon-only"></ion-icon>
          </ion-button>
        </div>
      </div>

      <div class="app-post-content">
        <p [innerHTML]="post.content | linkify"></p>
        <div *ngIf="post.imageUrl" class="app-post-image-wrap mt-3">
          <img [src]="post.imageUrl" class="app-post-image" />
        </div>
      </div>

      <div class="app-post-footer">
        <div style="display: flex; align-items: center; gap: 4px; padding: 6px 12px;">
          <!-- Like -->
          <ion-button fill="clear" size="small" class="app-post-action" (click)="onLike()" [disabled]="likeLoading">
            <ion-icon [name]="localLikedByMe ? 'heart' : 'heart-outline'" [color]="localLikedByMe ? 'danger' : ''" slot="start"></ion-icon>
            <span style="font-size: 13px; color: var(--app-text-secondary);">{{ localLikesCount }}</span>
          </ion-button>

          <!-- Comment toggle -->
          <ion-button fill="clear" size="small" class="app-post-action" (click)="toggleComments()">
            <ion-icon name="chatbubble-outline" slot="start"></ion-icon>
            <span style="font-size: 13px; color: var(--app-text-secondary);">{{ post.commentsCount }}</span>
          </ion-button>
        </div>

        <!-- Comments section -->
        <div *ngIf="showComments" class="app-post-comments">
          <div *ngIf="loadingComments" style="text-align: center; padding: 12px;">
            <ion-spinner name="crescent" style="transform: scale(0.7);"></ion-spinner>
          </div>

          <div *ngFor="let comment of comments" class="app-post-comment">
            <ion-avatar style="width: 28px; height: 28px; min-width: 28px; border: 1px solid var(--app-border);">
              <img *ngIf="comment.authorImageUrl" [src]="comment.authorImageUrl" />
              <div *ngIf="!comment.authorImageUrl" style="width: 100%; height: 100%; background: var(--app-gradient-primary); display: flex; align-items: center; justify-content: center; color: white; font-weight: 700; font-size: 11px; border-radius: 50%;">
                {{ (comment.authorName || 'U').charAt(0).toUpperCase() }}
              </div>
            </ion-avatar>
            <div style="flex: 1; min-width: 0;">
              <span style="font-weight: 600; font-size: 13px; color: var(--app-text-primary);">{{ comment.authorName || 'Usuario' }}</span>
              <p style="margin: 2px 0 0; font-size: 13px; color: var(--app-text-secondary); line-height: 1.4;">{{ comment.content }}</p>
            </div>
          </div>

          <!-- Add comment input -->
          <div class="app-post-comment-input">
            <ion-input [(ngModel)]="newComment" placeholder="Escribe un comentario..." style="flex: 1; --padding-start: 12px; --padding-end: 8px; font-size: 14px;"></ion-input>
            <ion-button fill="clear" size="small" [disabled]="!newComment.trim() || commentLoading" (click)="onAddComment()">
              <ion-icon name="send" color="primary"></ion-icon>
            </ion-button>
          </div>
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
      object-position: center;
      max-height: 300px;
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

    .app-post-comments {
      padding: 8px 16px 12px;
      border-top: 1px solid var(--app-border);
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    .app-post-comment {
      display: flex;
      align-items: flex-start;
      gap: 10px;
    }

    .app-post-comment-input {
      display: flex;
      align-items: center;
      gap: 4px;
      background: var(--app-surface-hover);
      border-radius: 999px;
      border: 1px solid var(--app-border);
      padding: 2px 4px 2px 0;
      margin-top: 4px;
    }
  `]
})
export class CommunityPostComponent implements OnInit {
  @Input() post!: CommunityPost;
  @Input() canDelete = false;
  @Output() deleted = new EventEmitter<string>();

  localLikedByMe = false;
  localLikesCount = 0;
  likeLoading = false;

  showComments = false;
  comments: CommunityComment[] = [];
  loadingComments = false;
  newComment = '';
  commentLoading = false;

  constructor(private communityService: CommunityService) { }

  ngOnInit() {
    this.localLikedByMe = this.post.likedByMe;
    this.localLikesCount = this.post.likesCount;
  }

  getAuthorInitial(): string {
    return this.post.authorName ? this.post.authorName.charAt(0).toUpperCase() : 'U';
  }

  formatPostDate(date: Date | string): string {
    const postDate = new Date(date);
    const now = new Date();

    const isToday = postDate.toDateString() === now.toDateString();

    const yesterday = new Date(now);
    yesterday.setDate(now.getDate() - 1);
    const isYesterday = postDate.toDateString() === yesterday.toDateString();

    const diffDays = (now.getTime() - postDate.getTime()) / (1000 * 60 * 60 * 24);
    const timeStr = postDate.toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit' });

    if (isToday) return timeStr;
    if (isYesterday) return `Ayer ${timeStr}`;
    if (diffDays < 7) return postDate.toLocaleDateString('es', { weekday: 'short' }) + ` ${timeStr}`;
    return postDate.toLocaleDateString('es', { day: 'numeric', month: 'short' });
  }

  onLike() {
    if (this.likeLoading) return;
    this.likeLoading = true;

    // Optimistic update
    this.localLikedByMe = !this.localLikedByMe;
    this.localLikesCount += this.localLikedByMe ? 1 : -1;

    this.communityService.toggleLike(this.post.communityId, this.post.id).subscribe({
      next: (res) => {
        this.localLikedByMe = res.liked;
        this.localLikesCount = res.likesCount;
        this.likeLoading = false;
      },
      error: () => {
        // Revert on error
        this.localLikedByMe = !this.localLikedByMe;
        this.localLikesCount += this.localLikedByMe ? 1 : -1;
        this.likeLoading = false;
      }
    });
  }

  toggleComments() {
    this.showComments = !this.showComments;
    if (this.showComments && this.comments.length === 0) {
      this.loadComments();
    }
  }

  loadComments() {
    this.loadingComments = true;
    this.communityService.getComments(this.post.communityId, this.post.id).subscribe({
      next: (res) => {
        this.comments = res;
        this.loadingComments = false;
      },
      error: () => {
        this.loadingComments = false;
      }
    });
  }

  onAddComment() {
    if (!this.newComment.trim() || this.commentLoading) return;
    this.commentLoading = true;
    const content = this.newComment.trim();
    this.newComment = '';

    this.communityService.addComment(this.post.communityId, this.post.id, content).subscribe({
      next: (comment) => {
        this.comments.push(comment);
        this.post.commentsCount++;
        this.commentLoading = false;
      },
      error: () => {
        this.commentLoading = false;
      }
    });
  }

  onDelete() {
    this.deleted.emit(this.post.id);
  }
}
