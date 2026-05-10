import { inject, injectable } from "tsyringe";
import { CommunityPostDTO } from "application/dto/CommunityDTO";
import { CommunityPostRepository } from "domain/repositories/CommunityPostRepository";
import { CommunityMemberRepository } from "domain/repositories/CommunityMemberRepository";

@injectable()
export class GetCommunityPostsUseCase {
  constructor(
    @inject("CommunityPostRepository")
    private readonly communityPostRepository: CommunityPostRepository,
    @inject("CommunityMemberRepository")
    private readonly communityMemberRepository: CommunityMemberRepository,
  ) {}

  async execute(requesterUserId: string, communityId: string): Promise<CommunityPostDTO[]> {
    const requesterMember = await this.communityMemberRepository.findByCommunityAndUser(communityId, requesterUserId);
    if (!requesterMember || requesterMember.status !== "approved") {
      throw new Error("Only approved members can view community posts");
    }

    const posts = await this.communityPostRepository.findByCommunityId(communityId);

    return posts.map((post) => post.toPrimitives());
  }
}
