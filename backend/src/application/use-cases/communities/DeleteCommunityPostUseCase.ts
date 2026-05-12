import { inject, injectable } from "tsyringe";
import { CommunityPostRepository } from "domain/repositories/CommunityPostRepository";
import { CommunityMemberRepository } from "domain/repositories/CommunityMemberRepository";
import { Logger } from "shared/logger/Logger";

@injectable()
export class DeleteCommunityPostUseCase {
  constructor(
    @inject("CommunityPostRepository")
    private readonly communityPostRepository: CommunityPostRepository,
    @inject("CommunityMemberRepository")
    private readonly communityMemberRepository: CommunityMemberRepository,
    @inject("Logger")
    private readonly logger: Logger,
  ) {}

  async execute(requesterUserId: string, communityId: string, postId: string): Promise<void> {
    const post = await this.communityPostRepository.findById(postId);
    if (!post || post.communityId !== communityId) {
      throw new Error("Post not found");
    }

    const requesterMember = await this.communityMemberRepository.findByCommunityAndUser(communityId, requesterUserId);
    if (!requesterMember || requesterMember.status !== "approved") {
      throw new Error("You are not a member of this community");
    }

    const isAdmin = requesterMember.role === "admin";
    const isAuthor = post.authorId === requesterUserId;

    if (!isAdmin && !isAuthor) {
      throw new Error("Only admins or the post author can delete a post");
    }

    await this.communityPostRepository.deletePost(postId);
    this.logger.info(`[DeleteCommunityPost] User ${requesterUserId} deleted post ${postId} in community ${communityId}`);
  }
}
