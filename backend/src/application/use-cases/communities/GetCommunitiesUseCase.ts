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

    // Get all memberships for this user to enrich the DTO
    const memberships = await this.communityMemberRepository.findByUserId(requesterUserId);
    const membershipMap = new Map(memberships.map((m) => [m.communityId, m]));

    // Ideally, we'd count members per community but for performance we might skip it or do it batch.
    // For this implementation, we will return basic info.
    return communities.map((c) => {
      const membership = membershipMap.get(c.id);
      return {
        ...c.toPrimitives(),
        myRole: membership?.role,
        myStatus: membership?.status,
      };
    });
  }
}
