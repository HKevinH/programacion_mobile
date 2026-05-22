import { Injectable } from '@angular/core';
import { CommunityRepository } from '../domain/repositories/community.repository';
import { Observable } from 'rxjs';
import { Community, CommunityMember } from '../domain/entities/community.entity';
import { CommunityPost, CommunityComment } from '../domain/entities/community-post.entity';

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

  createCommunity(data: { name: string; description: string; privacy: 'public' | 'private'; imageUrl?: string }): Observable<Community> {
    return this.repository.createCommunity(data);
  }

  joinCommunity(communityId: string): Observable<{ status: string }> {
    return this.repository.joinCommunity(communityId);
  }

  leaveCommunity(communityId: string): Observable<void> {
    return this.repository.leaveCommunity(communityId);
  }

  approveJoinRequest(communityId: string, memberId: string): Observable<void> {
    return this.repository.approveJoinRequest(communityId, memberId);
  }

  getMembers(communityId: string): Observable<CommunityMember[]> {
    return this.repository.getMembers(communityId);
  }

  getPendingMembers(communityId: string): Observable<CommunityMember[]> {
    return this.repository.getPendingMembers(communityId);
  }

  getFeed(): Observable<CommunityPost[]> {
    return this.repository.getFeed();
  }

  getCommunityPosts(communityId: string): Observable<CommunityPost[]> {
    return this.repository.getCommunityPosts(communityId);
  }

  createPost(communityId: string, content: string, imageUrl?: string): Observable<CommunityPost> {
    return this.repository.createPost(communityId, content, imageUrl);
  }

  deletePost(communityId: string, postId: string): Observable<void> {
    return this.repository.deletePost(communityId, postId);
  }

  toggleLike(communityId: string, postId: string): Observable<{ liked: boolean; likesCount: number }> {
    return this.repository.toggleLike(communityId, postId);
  }

  getComments(communityId: string, postId: string): Observable<CommunityComment[]> {
    return this.repository.getComments(communityId, postId);
  }

  addComment(communityId: string, postId: string, content: string): Observable<CommunityComment> {
    return this.repository.addComment(communityId, postId, content);
  }

  uploadPostImage(file: File): Observable<{ imageUrl: string }> {
    return this.repository.uploadPostImage(file);
  }

  updateCommunity(id: string, data: { name?: string; description?: string; privacy?: 'public' | 'private'; imageUrl?: string | null }): Observable<Community> {
    return this.repository.updateCommunity(id, data);
  }
}
