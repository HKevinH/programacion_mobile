import { Component, Input } from '@angular/core';
import { CommunityPost } from '../../../domain/entities/community-post.entity';

@Component({
  selector: 'app-community-post',
  standalone: false,
  template: `
    <ion-card class="mb-4 shadow-sm border border-gray-100">
      <ion-card-header>
        <div class="flex items-center justify-between">
          <div class="flex items-center gap-2">
            <ion-avatar class="w-8 h-8">
              <div class="w-full h-full bg-primary text-white flex items-center justify-center font-bold text-sm">
                {{ getInitial() }}
              </div>
            </ion-avatar>
            <div>
              <ion-card-subtitle class="m-0 text-gray-800 font-semibold">
                {{ post.communityName || 'Comunidad' }}
              </ion-card-subtitle>
              <p class="text-xs text-gray-500 m-0">
                {{ post.createdAt | date:'short' }}
              </p>
            </div>
          </div>
        </div>
      </ion-card-header>

      <ion-card-content>
        <p class="text-gray-700 whitespace-pre-wrap" [innerHTML]="post.content | linkify"></p>
      </ion-card-content>
    </ion-card>
  `,
  styles: [`
    ion-card {
      border-radius: 12px;
      --background: white;
    }
  `]
})
export class CommunityPostComponent {
  @Input() post!: CommunityPost;

  getInitial(): string {
    return this.post.communityName ? this.post.communityName.charAt(0).toUpperCase() : 'C';
  }
}
