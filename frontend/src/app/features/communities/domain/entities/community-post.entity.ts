export interface CommunityPost {
  id: string;
  communityId: string;
  communityName?: string;
  authorId: string;
  authorName?: string;
  authorImageUrl?: string;
  content: string;
  imageUrl?: string;
  likesCount: number;
  likedByMe: boolean;
  commentsCount: number;
  createdAt: string | Date;
}

export interface CommunityComment {
  id: string;
  postId: string;
  authorId: string;
  authorName?: string;
  authorImageUrl?: string;
  content: string;
  createdAt: string | Date;
}
