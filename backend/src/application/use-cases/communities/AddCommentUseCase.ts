import { inject, injectable } from "tsyringe";
import { CommunityCommentDTO } from "application/dto/CommunityDTO";
import { CommunityPostRepository } from "domain/repositories/CommunityPostRepository";
import { CommunityMemberRepository } from "domain/repositories/CommunityMemberRepository";
import { UserRepository } from "domain/repositories/UserRepository";
import { Logger } from "shared/logger/Logger";

@injectable()
export class AddCommentUseCase {
  constructor(
    @inject("CommunityPostRepository")
    private readonly communityPostRepository: CommunityPostRepository,
    @inject("CommunityMemberRepository")
    private readonly communityMemberRepository: CommunityMemberRepository,
    @inject("UserRepository")
    private readonly userRepository: UserRepository,
    @inject("Logger")
    private readonly logger: Logger,
  ) {}

  async execute(requesterUserId: string, communityId: string, postId: string, content: string): Promise<CommunityCommentDTO> {
    if (!content || content.trim().length === 0) throw new Error("Comment content is required");

    const requesterMember = await this.communityMemberRepository.findByCommunityAndUser(communityId, requesterUserId);
    if (!requesterMember || requesterMember.status !== "approved") {
      throw new Error("Only approved members can comment on posts");
    }

    const commentId = await this.communityPostRepository.addComment({
      postId,
      authorId: requesterUserId,
      content: content.trim(),
    });

    const user = await this.userRepository.findById(requesterUserId);
    this.logger.info(`[AddComment] User ${requesterUserId} commented on post ${postId}`);

    return {
      id: commentId,
      postId,
      authorId: requesterUserId,
      authorName: user?.fullName ?? "Usuario",
      authorImageUrl: user?.profileImageUrl ?? undefined,
      content: content.trim(),
      createdAt: new Date(),
    };
  }
}
