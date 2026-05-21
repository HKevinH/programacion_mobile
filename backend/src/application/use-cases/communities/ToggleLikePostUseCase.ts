import { inject, injectable } from "tsyringe";
import { CommunityPostRepository } from "domain/repositories/CommunityPostRepository";
import { CommunityMemberRepository } from "domain/repositories/CommunityMemberRepository";

@injectable()
export class ToggleLikePostUseCase {
  constructor(
    @inject("CommunityPostRepository")
    private readonly communityPostRepository: CommunityPostRepository,
    @inject("CommunityMemberRepository")
    private readonly communityMemberRepository: CommunityMemberRepository,
  ) {}

  async execute(requesterUserId: string, communityId: string, postId: string): Promise<{ liked: boolean; likesCount: number }> {
    const requesterMember = await this.communityMemberRepository.findByCommunityAndUser(communityId, requesterUserId);
    if (!requesterMember || requesterMember.status !== "approved") {
      throw new Error("Only approved members can like posts");
    }

    return this.communityPostRepository.toggleLike(postId, requesterUserId);
  }
}
