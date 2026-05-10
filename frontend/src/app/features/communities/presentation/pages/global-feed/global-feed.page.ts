import { Component, OnInit } from '@angular/core';
import { CommunityService } from '../../../application/community.service';
import { CommunityPost } from '../../../domain/entities/community-post.entity';

@Component({
  selector: 'app-global-feed',
  standalone: false,
  templateUrl: './global-feed.page.html',
})
export class GlobalFeedPage implements OnInit {
  posts: CommunityPost[] = [];
  loading = true;

  constructor(private communityService: CommunityService) {}

  ngOnInit() {
    this.loadFeed();
  }

  ionViewWillEnter() {
    // Reload when entering the view to get fresh posts
    this.loadFeed();
  }

  loadFeed(event?: any) {
    this.loading = !event;
    this.communityService.getFeed().subscribe({
      next: (posts) => {
        this.posts = posts;
        this.loading = false;
        if (event) event.target.complete();
      },
      error: (err) => {
        console.error('Error loading feed', err);
        this.loading = false;
        if (event) event.target.complete();
      }
    });
  }

  doRefresh(event: any) {
    this.loadFeed(event);
  }
}
