import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { CommunityRepository } from '../../domain/repositories/community.repository';
import { Community, CommunityMember } from '../../domain/entities/community.entity';
import { CommunityPost, CommunityComment } from '../../domain/entities/community-post.entity';
import { environment } from '../../../../../environments/environment';

@Injectable()
export class HttpCommunityRepository implements CommunityRepository {
  private readonly baseUrl = `${environment.apiUrl}/communities`;

  constructor(private http: HttpClient) {}

  getCommunities(query?: string): Observable<Community[]> {
    const options = query ? { params: { q: query } } : {};
    return this.http.get<Community[]>(this.baseUrl, options);
  }

  getCommunityDetails(id: string): Observable<Community> {
    return this.http.get<Community>(`${this.baseUrl}/${id}`);
  }

  createCommunity(data: { name: string; description: string; privacy: 'public' | 'private'; imageUrl?: string }): Observable<Community> {
    return this.http.post<Community>(this.baseUrl, data);
  }

  joinCommunity(communityId: string): Observable<{ status: string }> {
    return this.http.post<{ status: string }>(`${this.baseUrl}/${communityId}/join`, {});
  }

  leaveCommunity(communityId: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${communityId}/leave`);
  }

  approveJoinRequest(communityId: string, memberId: string): Observable<void> {
    return this.http.post<void>(`${this.baseUrl}/${communityId}/members/${memberId}/approve`, {});
  }

  getMembers(communityId: string): Observable<CommunityMember[]> {
    return this.http.get<CommunityMember[]>(`${this.baseUrl}/${communityId}/members`);
  }

  getPendingMembers(communityId: string): Observable<CommunityMember[]> {
    return this.http.get<CommunityMember[]>(`${this.baseUrl}/${communityId}/members/pending`);
  }

  getFeed(): Observable<CommunityPost[]> {
    return this.http.get<CommunityPost[]>(`${this.baseUrl}/feed`);
  }

  getCommunityPosts(communityId: string): Observable<CommunityPost[]> {
    return this.http.get<CommunityPost[]>(`${this.baseUrl}/${communityId}/posts`);
  }

  createPost(communityId: string, content: string, imageUrl?: string): Observable<CommunityPost> {
    return this.http.post<CommunityPost>(`${this.baseUrl}/${communityId}/posts`, { content, imageUrl });
  }

  deletePost(communityId: string, postId: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${communityId}/posts/${postId}`);
  }

  toggleLike(communityId: string, postId: string): Observable<{ liked: boolean; likesCount: number }> {
    return this.http.post<{ liked: boolean; likesCount: number }>(`${this.baseUrl}/${communityId}/posts/${postId}/like`, {});
  }

  getComments(communityId: string, postId: string): Observable<CommunityComment[]> {
    return this.http.get<CommunityComment[]>(`${this.baseUrl}/${communityId}/posts/${postId}/comments`);
  }

  addComment(communityId: string, postId: string, content: string): Observable<CommunityComment> {
    return this.http.post<CommunityComment>(`${this.baseUrl}/${communityId}/posts/${postId}/comments`, { content });
  }

  uploadPostImage(file: File): Observable<{ imageUrl: string }> {
    const formData = new FormData();
    formData.append('image', file);
    return this.http.post<{ imageUrl: string }>(`${this.baseUrl}/upload-image`, formData);
  }

  updateCommunity(id: string, data: { name?: string; description?: string; privacy?: 'public' | 'private'; imageUrl?: string | null }): Observable<Community> {
    return this.http.patch<Community>(`${this.baseUrl}/${id}`, data);
  }
}
