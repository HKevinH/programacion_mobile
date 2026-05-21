import { inject, injectable } from "tsyringe";
import { CommunitySummaryDTO } from "application/dto/CommunityDTO";
import { CommunityRepository } from "domain/repositories/CommunityRepository";
import { CommunityMemberRepository } from "domain/repositories/CommunityMemberRepository";

@injectable()
export class GetCommunityDetailsUseCase {
  constructor(
    @inject("CommunityRepository")
    private readonly communityRepository: CommunityRepository,
    @inject("CommunityMemberRepository")
    private readonly communityMemberRepository: CommunityMemberRepository,
  ) {}

  async execute(requesterUserId: string, communityId: string): Promise<CommunitySummaryDTO> {
    const community = await this.communityRepository.findById(communityId);
    if (!community || !community.isActive) {
      throw new Error("Community not found");
    }

    const membership = await this.communityMemberRepository.findByCommunityAndUser(communityId, requesterUserId);
    
    // Check if it's private and the user is not approved
    // We can still show the detail but maybe hide posts or members in the controller.
    
    // Count total members (in a real app, use an aggregation or counter field)
    const members = await this.communityMemberRepository.findByCommunityId(communityId);
    const approvedMembers = members.filter((m) => m.status === "approved");

    return {
      ...community.toPrimitives(),
      membersCount: approvedMembers.length,
      myRole: membership?.role,
      myStatus: membership?.status,
    };
  }
}
