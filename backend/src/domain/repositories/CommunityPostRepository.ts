import { CommunityPost } from "../entities/CommunityPost";

export interface CommunityPostRepository {
  save(post: CommunityPost): Promise<void>;
  findByCommunityId(communityId: string, limit?: number): Promise<CommunityPost[]>;
  findByCommunityIds(communityIds: string[], limit?: number): Promise<CommunityPost[]>;
}
