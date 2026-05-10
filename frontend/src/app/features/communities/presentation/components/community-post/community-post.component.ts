import { Component, Input } from '@angular/core';
import { CommunityPost } from '../../../domain/entities/community-post.entity';

@Component({
  selector: 'app-community-post',
  standalone: false,
  template: `
    <ion-card class="mb-4 shadow-md border border-gray-700 mx-0">
      <ion-card-header class="pb-2">
        <div class="flex items-center justify-between">
          <div class="flex items-center gap-3">
            <ion-avatar class="w-10 h-10 border border-gray-600 shadow-sm">
              <div class="w-full h-full bg-primary text-white flex items-center justify-center font-bold text-base">
                {{ getInitial() }}
              </div>
            </ion-avatar>
            <div>
              <ion-card-subtitle class="m-0 text-white font-bold text-sm tracking-wide">
                {{ post.communityName || 'Comunidad' }}
              </ion-card-subtitle>
              <p class="text-[10px] text-gray-400 m-0 uppercase tracking-tighter">
                {{ post.createdAt | date:'medium' }}
              </p>
            </div>
          </div>
        </div>
      </ion-card-header>

      <ion-card-content class="pt-2">
        <p class="text-gray-200 text-[15px] leading-relaxed whitespace-pre-wrap" [innerHTML]="post.content | linkify"></p>
      </ion-card-content>
    </ion-card>
  `,
  styles: [`
    ion-card {
      border-radius: 16px;
      --background: var(--ion-color-step-150, #1e1e1e);
      margin-inline: 0;
    }
  `]
})
export class CommunityPostComponent {
  @Input() post!: CommunityPost;

  getInitial(): string {
    return this.post.communityName ? this.post.communityName.charAt(0).toUpperCase() : 'C';
  }
}
