export interface Community {
  id: string;
  name: string;
  description: string;
  privacy: 'public' | 'private';
  createdBy: string;
  isActive: boolean;
  createdAt: string | Date;
  updatedAt: string | Date;
  membersCount?: number;
  myRole?: 'admin' | 'member';
  myStatus?: 'pending' | 'approved';
}

export interface CommunityMember {
  id: string;
  communityId: string;
  userId: string;
  role: 'admin' | 'member';
  status: 'pending' | 'approved';
  joinedAt: string | Date;
}
