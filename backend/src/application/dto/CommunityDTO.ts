export interface CreateCommunityDTO {
  name: string;
  description: string;
  privacy: "public" | "private";
}

export interface CommunitySummaryDTO {
  id: string;
  name: string;
  description: string;
  privacy: "public" | "private";
  createdBy: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  membersCount?: number;
  myRole?: "admin" | "member";
  myStatus?: "pending" | "approved";
}

export interface CreateCommunityPostDTO {
  content: string;
}

export interface CommunityPostDTO {
  id: string;
  communityId: string;
  communityName?: string;
  authorId: string;
  authorName?: string;
  authorImageUrl?: string;
  content: string;
  createdAt: Date;
}
