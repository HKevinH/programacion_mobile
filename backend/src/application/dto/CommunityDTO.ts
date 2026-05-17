export interface CreateCommunityDTO {
  name: string;
  description: string;
  privacy: "public" | "private";
  imageUrl?: string;
}

export interface UpdateCommunityDTO {
  name?: string;
  description?: string;
  privacy?: "public" | "private";
  imageUrl?: string | null;
}

export interface CommunitySummaryDTO {
  id: string;
  name: string;
  description: string;
  privacy: "public" | "private";
  createdBy: string;
  imageUrl?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  membersCount?: number;
  myRole?: "admin" | "member";
  myStatus?: "pending" | "approved";
}

export interface CreateCommunityPostDTO {
  content: string;
  imageUrl?: string;
}

export interface CommunityPostDTO {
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
  createdAt: Date;
}

export interface CommunityMemberDTO {
  id: string;
  communityId: string;
  userId: string;
  role: "admin" | "member";
  status: "pending" | "approved";
  userName?: string;
  userImageUrl?: string;
  joinedAt: Date;
}

export interface CommunityCommentDTO {
  id: string;
  postId: string;
  authorId: string;
  authorName?: string;
  authorImageUrl?: string;
  content: string;
  createdAt: Date;
}
