import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { CommunityRepository } from '../../domain/repositories/community.repository';
import { Community } from '../../domain/entities/community.entity';
import { CommunityPost } from '../../domain/entities/community-post.entity';
import { environment } from '../../../../../environments/environment';

@Injectable()
export class HttpCommunityRepository implements CommunityRepository {
  private readonly baseUrl = `${environment.apiUrl}/api/communities`;

  constructor(private http: HttpClient) {}

  getCommunities(query?: string): Observable<Community[]> {
    const options = query ? { params: { q: query } } : {};
    return this.http.get<Community[]>(this.baseUrl, options);
  }

  getCommunityDetails(id: string): Observable<Community> {
    return this.http.get<Community>(`${this.baseUrl}/${id}`);
  }

  createCommunity(data: { name: string; description: string; privacy: 'public' | 'private' }): Observable<Community> {
    return this.http.post<Community>(this.baseUrl, data);
  }

  joinCommunity(communityId: string): Observable<{ status: string }> {
    return this.http.post<{ status: string }>(`${this.baseUrl}/${communityId}/join`, {});
  }

  approveJoinRequest(communityId: string, memberId: string): Observable<void> {
    return this.http.post<void>(`${this.baseUrl}/${communityId}/members/${memberId}/approve`, {});
  }

  getFeed(): Observable<CommunityPost[]> {
    return this.http.get<CommunityPost[]>(`${this.baseUrl}/feed`);
  }

  getCommunityPosts(communityId: string): Observable<CommunityPost[]> {
    return this.http.get<CommunityPost[]>(`${this.baseUrl}/${communityId}/posts`);
  }

  createPost(communityId: string, content: string): Observable<CommunityPost> {
    return this.http.post<CommunityPost>(`${this.baseUrl}/${communityId}/posts`, { content });
  }
}
