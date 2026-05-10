import { Community } from '../entities/community.entity';
import { CommunityPost } from '../entities/community-post.entity';
import { Observable } from 'rxjs';

export abstract class CommunityRepository {
  abstract getCommunities(query?: string): Observable<Community[]>;
  abstract getCommunityDetails(id: string): Observable<Community>;
  abstract createCommunity(data: { name: string; description: string; privacy: 'public' | 'private' }): Observable<Community>;
  abstract joinCommunity(communityId: string): Observable<{ status: string }>;
  abstract approveJoinRequest(communityId: string, memberId: string): Observable<void>;
  
  abstract getFeed(): Observable<CommunityPost[]>;
  abstract getCommunityPosts(communityId: string): Observable<CommunityPost[]>;
  abstract createPost(communityId: string, content: string): Observable<CommunityPost>;
}
