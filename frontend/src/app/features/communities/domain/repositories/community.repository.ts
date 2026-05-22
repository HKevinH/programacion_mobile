import { Community, CommunityMember } from '../entities/community.entity';
import { CommunityPost, CommunityComment } from '../entities/community-post.entity';
import { Observable } from 'rxjs';

export abstract class CommunityRepository {
  abstract getCommunities(query?: string): Observable<Community[]>;
  abstract getCommunityDetails(id: string): Observable<Community>;
  abstract createCommunity(data: { name: string; description: string; privacy: 'public' | 'private'; imageUrl?: string }): Observable<Community>;
  abstract joinCommunity(communityId: string): Observable<{ status: string }>;
  abstract leaveCommunity(communityId: string): Observable<void>;
  abstract approveJoinRequest(communityId: string, memberId: string): Observable<void>;

  abstract getMembers(communityId: string): Observable<CommunityMember[]>;
  abstract getPendingMembers(communityId: string): Observable<CommunityMember[]>;

  abstract getFeed(): Observable<CommunityPost[]>;
  abstract getCommunityPosts(communityId: string): Observable<CommunityPost[]>;
  abstract createPost(communityId: string, content: string, imageUrl?: string): Observable<CommunityPost>;
  abstract deletePost(communityId: string, postId: string): Observable<void>;
  abstract toggleLike(communityId: string, postId: string): Observable<{ liked: boolean; likesCount: number }>;

  abstract getComments(communityId: string, postId: string): Observable<CommunityComment[]>;
  abstract addComment(communityId: string, postId: string, content: string): Observable<CommunityComment>;

  abstract uploadPostImage(file: File): Observable<{ imageUrl: string }>;

  abstract updateCommunity(id: string, data: { name?: string; description?: string; privacy?: 'public' | 'private'; imageUrl?: string | null }): Observable<Community>;
}
