import { CommunityMember } from "../entities/CommunityMember";

export interface CommunityMemberRepository {
  save(member: CommunityMember): Promise<void>;
  findById(id: string): Promise<CommunityMember | null>;
  findByCommunityId(communityId: string): Promise<CommunityMember[]>;
  findByUserId(userId: string): Promise<CommunityMember[]>;
  findByCommunityAndUser(communityId: string, userId: string): Promise<CommunityMember | null>;
  countApprovedByCommunityIds(communityIds: string[]): Promise<Map<string, number>>;
  remove(communityId: string, userId: string): Promise<void>;
}
