import { inject, injectable } from "tsyringe";
import { CommunityPostDTO } from "application/dto/CommunityDTO";
import { CommunityRepository } from "domain/repositories/CommunityRepository";
import { CommunityPostRepository } from "domain/repositories/CommunityPostRepository";
import { CommunityMemberRepository } from "domain/repositories/CommunityMemberRepository";

@injectable()
export class GetUserFeedPostsUseCase {
  constructor(
    @inject("CommunityRepository")
    private readonly communityRepository: CommunityRepository,
    @inject("CommunityPostRepository")
    private readonly communityPostRepository: CommunityPostRepository,
    @inject("CommunityMemberRepository")
    private readonly communityMemberRepository: CommunityMemberRepository,
  ) {}

  async execute(requesterUserId: string): Promise<CommunityPostDTO[]> {
    // 1. Get all communities the user is an approved member of
    const memberships = await this.communityMemberRepository.findByUserId(requesterUserId);
    const approvedCommunityIds = memberships
      .filter((m) => m.status === "approved")
      .map((m) => m.communityId);

    if (approvedCommunityIds.length === 0) {
      return [];
    }

    // 2. Fetch posts for these communities
    const posts = await this.communityPostRepository.findByCommunityIds(approvedCommunityIds);

    // 3. Fetch community details to attach the name
    // Optimization: Only fetch unique communities that actually have posts
    const uniqueCommunityIds = [...new Set(posts.map((p) => p.communityId))];
    const communitiesInfo = await Promise.all(
      uniqueCommunityIds.map((id) => this.communityRepository.findById(id))
    );
    const communityNameMap = new Map<string, string>();
    communitiesInfo.forEach((c) => {
      if (c) communityNameMap.set(c.id, c.name);
    });

    return posts.map((post) => ({
      ...post.toPrimitives(),
      communityName: communityNameMap.get(post.communityId) || "Unknown Community",
    }));
  }
}
