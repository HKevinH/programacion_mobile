export interface CommunityPost {
  id: string;
  communityId: string;
  communityName?: string;
  authorId: string;
  authorName?: string;
  authorImageUrl?: string;
  content: string;
  imageUrl?: string;
  createdAt: string | Date;
}
