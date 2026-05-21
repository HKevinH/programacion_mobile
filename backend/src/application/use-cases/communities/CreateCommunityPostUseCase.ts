import { inject, injectable } from "tsyringe";
import { CreateCommunityPostDTO, CommunityPostDTO } from "application/dto/CommunityDTO";
import { CommunityPost } from "domain/entities/CommunityPost";
import { CommunityPostRepository } from "domain/repositories/CommunityPostRepository";
import { CommunityMemberRepository } from "domain/repositories/CommunityMemberRepository";
import { Logger } from "shared/logger/Logger";

@injectable()
export class CreateCommunityPostUseCase {
  constructor(
    @inject("CommunityPostRepository")
    private readonly communityPostRepository: CommunityPostRepository,
    @inject("CommunityMemberRepository")
    private readonly communityMemberRepository: CommunityMemberRepository,
    @inject("Logger")
    private readonly logger: Logger,
  ) {}

  async execute(requesterUserId: string, communityId: string, dto: CreateCommunityPostDTO): Promise<CommunityPostDTO> {
    const requesterMember = await this.communityMemberRepository.findByCommunityAndUser(communityId, requesterUserId);

    if (!requesterMember || requesterMember.status !== "approved") {
      throw new Error("Only approved members can post in the community");
    }

    const post = CommunityPost.create({
      communityId,
      authorId: requesterUserId,
      content: dto.content,
      imageUrl: dto.imageUrl,
    });

    await this.communityPostRepository.save(post);

    this.logger.info(`[CreateCommunityPost] User ${requesterUserId} created post in community ${communityId}`);

    return {
      ...post.toPrimitives(),
      likesCount: 0,
      likedByMe: false,
      commentsCount: 0,
    };
  }
}
