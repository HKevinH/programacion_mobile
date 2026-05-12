import { inject, injectable } from "tsyringe";
import { CreateCommunityDTO, CommunitySummaryDTO } from "application/dto/CommunityDTO";
import { Community } from "domain/entities/Community";
import { CommunityMember } from "domain/entities/CommunityMember";
import { CommunityRepository } from "domain/repositories/CommunityRepository";
import { CommunityMemberRepository } from "domain/repositories/CommunityMemberRepository";
import { UserRepository } from "domain/repositories/UserRepository";
import { UserNotFoundError } from "domain/errors/DomainErrors";
import { Logger } from "shared/logger/Logger";

@injectable()
export class CreateCommunityUseCase {
  constructor(
    @inject("CommunityRepository")
    private readonly communityRepository: CommunityRepository,
    @inject("CommunityMemberRepository")
    private readonly communityMemberRepository: CommunityMemberRepository,
    @inject("UserRepository")
    private readonly userRepository: UserRepository,
    @inject("Logger")
    private readonly logger: Logger,
  ) {}

  async execute(requesterUserId: string, dto: CreateCommunityDTO): Promise<CommunitySummaryDTO> {
    const requester = await this.userRepository.findById(requesterUserId);
    if (!requester) {
      throw new UserNotFoundError(requesterUserId);
    }

    const community = Community.create({
      name: dto.name,
      description: dto.description,
      privacy: dto.privacy,
      createdBy: requesterUserId,
      imageUrl: dto.imageUrl,
    });

    // Creator is automatically an admin and approved
    const adminMember = CommunityMember.create({
      communityId: community.id,
      userId: requesterUserId,
      role: "admin",
      status: "approved",
    });

    await this.communityRepository.save(community);
    await this.communityMemberRepository.save(adminMember);

    this.logger.info(`[CreateCommunity] Created community ${community.id} by user ${requesterUserId}`);

    return {
      ...community.toPrimitives(),
      membersCount: 1,
      myRole: "admin",
      myStatus: "approved",
    };
  }
}
