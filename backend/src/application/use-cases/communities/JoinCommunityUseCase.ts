import { inject, injectable } from "tsyringe";
import { CommunityMember } from "domain/entities/CommunityMember";
import { CommunityRepository } from "domain/repositories/CommunityRepository";
import { CommunityMemberRepository } from "domain/repositories/CommunityMemberRepository";
import { Logger } from "shared/logger/Logger";

@injectable()
export class JoinCommunityUseCase {
  constructor(
    @inject("CommunityRepository")
    private readonly communityRepository: CommunityRepository,
    @inject("CommunityMemberRepository")
    private readonly communityMemberRepository: CommunityMemberRepository,
    @inject("Logger")
    private readonly logger: Logger,
  ) {}

  async execute(requesterUserId: string, communityId: string): Promise<{ status: "pending" | "approved" }> {
    const community = await this.communityRepository.findById(communityId);
    if (!community || !community.isActive) {
      throw new Error("Community not found or inactive");
    }

    const existingMember = await this.communityMemberRepository.findByCommunityAndUser(communityId, requesterUserId);
    if (existingMember) {
      throw new Error("User is already a member or has a pending request");
    }

    const status = community.privacy === "public" ? "approved" : "pending";

    const member = CommunityMember.create({
      communityId,
      userId: requesterUserId,
      role: "member",
      status,
    });

    await this.communityMemberRepository.save(member);

    this.logger.info(`[JoinCommunity] User ${requesterUserId} joined community ${communityId} with status ${status}`);

    return { status };
  }
}
