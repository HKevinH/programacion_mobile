import { inject, injectable } from "tsyringe";
import { CommunitySummaryDTO } from "application/dto/CommunityDTO";
import { CommunityRepository } from "domain/repositories/CommunityRepository";
import { CommunityMemberRepository } from "domain/repositories/CommunityMemberRepository";

@injectable()
export class GetCommunitiesUseCase {
  constructor(
    @inject("CommunityRepository")
    private readonly communityRepository: CommunityRepository,
    @inject("CommunityMemberRepository")
    private readonly communityMemberRepository: CommunityMemberRepository,
  ) {}

  async execute(requesterUserId: string, query?: string): Promise<CommunitySummaryDTO[]> {
    const communities = query
      ? await this.communityRepository.search(query)
      : await this.communityRepository.findAll();

    if (communities.length === 0) return [];

    const communityIds = communities.map((c) => c.id);

    const [memberships, memberCounts] = await Promise.all([
      this.communityMemberRepository.findByUserId(requesterUserId),
      this.communityMemberRepository.countApprovedByCommunityIds(communityIds),
    ]);

    const membershipMap = new Map(memberships.map((m) => [m.communityId, m]));

    return communities.map((c) => {
      const membership = membershipMap.get(c.id);
      return {
        ...c.toPrimitives(),
        membersCount: memberCounts.get(c.id) ?? 0,
        myRole: membership?.role,
        myStatus: membership?.status,
      };
    });
  }
}
