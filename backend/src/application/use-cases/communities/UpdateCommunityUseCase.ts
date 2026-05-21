import { inject, injectable } from "tsyringe";
import { UpdateCommunityDTO, CommunitySummaryDTO } from "application/dto/CommunityDTO";
import { CommunityRepository } from "domain/repositories/CommunityRepository";
import { CommunityMemberRepository } from "domain/repositories/CommunityMemberRepository";
import { Logger } from "shared/logger/Logger";

@injectable()
export class UpdateCommunityUseCase {
  constructor(
    @inject("CommunityRepository")
    private readonly communityRepository: CommunityRepository,
    @inject("CommunityMemberRepository")
    private readonly communityMemberRepository: CommunityMemberRepository,
    @inject("Logger")
    private readonly logger: Logger,
  ) {}

  async execute(requesterUserId: string, communityId: string, dto: UpdateCommunityDTO): Promise<CommunitySummaryDTO> {
    const requesterMember = await this.communityMemberRepository.findByCommunityAndUser(communityId, requesterUserId);
    if (!requesterMember || requesterMember.role !== "admin") {
      throw new Error("Only admins can update community settings");
    }

    const community = await this.communityRepository.findById(communityId);
    if (!community) {
      throw new Error("Community not found");
    }

    community.updateDetails({
      name: dto.name,
      description: dto.description,
      privacy: dto.privacy,
      imageUrl: dto.imageUrl,
    });

    await this.communityRepository.save(community);

    this.logger.info(`[UpdateCommunity] Community ${communityId} updated by admin ${requesterUserId}`);

    const members = await this.communityMemberRepository.findByCommunityId(communityId);
    const approvedCount = members.filter((m) => m.status === "approved").length;

    return {
      ...community.toPrimitives(),
      membersCount: approvedCount,
      myRole: "admin",
      myStatus: "approved",
    };
  }
}
