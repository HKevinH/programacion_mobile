import { CommunityPost } from "../entities/CommunityPost";

export interface CommunityPostRepository {
  save(post: CommunityPost): Promise<void>;
  findById(postId: string): Promise<CommunityPost | null>;
  findByCommunityId(communityId: string, limit?: number): Promise<CommunityPost[]>;
  findByCommunityIds(communityIds: string[], limit?: number): Promise<CommunityPost[]>;
  deletePost(postId: string): Promise<void>;
  toggleLike(postId: string, userId: string): Promise<{ liked: boolean; likesCount: number }>;
  isLikedByUser(postId: string, userId: string): Promise<boolean>;
  addComment(data: { postId: string; authorId: string; content: string }): Promise<string>;
  getComments(postId: string): Promise<{ id: string; postId: string; authorId: string; content: string; createdAt: Date }[]>;
  enrichPostsWithInteractions(
    posts: CommunityPost[],
    currentUserId: string,
  ): Promise<{ postId: string; likesCount: number; likedByMe: boolean; commentsCount: number }[]>;
}
