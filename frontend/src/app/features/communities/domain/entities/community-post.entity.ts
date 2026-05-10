export interface CommunityPost {
  id: string;
  communityId: string;
  communityName?: string;
  authorId: string;
  content: string;
  createdAt: string | Date;
}
