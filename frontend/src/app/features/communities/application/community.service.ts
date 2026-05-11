import { Injectable } from '@angular/core';
import { CommunityRepository } from '../domain/repositories/community.repository';
import { Observable } from 'rxjs';
import { Community } from '../domain/entities/community.entity';
import { CommunityPost } from '../domain/entities/community-post.entity';

@Injectable({
  providedIn: 'root'
})
export class CommunityService {
  constructor(private repository: CommunityRepository) {}

  getCommunities(query?: string): Observable<Community[]> {
    return this.repository.getCommunities(query);
  }

  getCommunityDetails(id: string): Observable<Community> {
    return this.repository.getCommunityDetails(id);
  }

  createCommunity(data: { name: string; description: string; privacy: 'public' | 'private' }): Observable<Community> {
    return this.repository.createCommunity(data);
  }

  joinCommunity(communityId: string): Observable<{ status: string }> {
    return this.repository.joinCommunity(communityId);
  }

  approveJoinRequest(communityId: string, memberId: string): Observable<void> {
    return this.repository.approveJoinRequest(communityId, memberId);
  }

  getFeed(): Observable<CommunityPost[]> {
    return this.repository.getFeed();
  }

  getCommunityPosts(communityId: string): Observable<CommunityPost[]> {
    return this.repository.getCommunityPosts(communityId);
  }

  createPost(communityId: string, content: string): Observable<CommunityPost> {
    return this.repository.createPost(communityId, content);
  }
}
