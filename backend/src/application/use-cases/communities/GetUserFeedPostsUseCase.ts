import { inject, injectable } from "tsyringe";
import { CommunityPostDTO } from "../../dto/CommunityDTO";
import { CommunityRepository } from "../../../domain/repositories/CommunityRepository";
import { CommunityPostRepository } from "../../../domain/repositories/CommunityPostRepository";
import { CommunityMemberRepository } from "../../../domain/repositories/CommunityMemberRepository";
import { UserRepository } from "../../../domain/repositories/UserRepository";

@injectable()
export class GetUserFeedPostsUseCase {
  constructor(
    @inject("CommunityRepository")
    private readonly communityRepository: CommunityRepository,
    @inject("CommunityPostRepository")
    private readonly communityPostRepository: CommunityPostRepository,
    @inject("CommunityMemberRepository")
    private readonly communityMemberRepository: CommunityMemberRepository,
    @inject("UserRepository")
    private readonly userRepository: UserRepository,
  ) {}

  async execute(requesterUserId: string): Promise<CommunityPostDTO[]> {
    const memberships = await this.communityMemberRepository.findByUserId(requesterUserId);
    const approvedCommunityIds = memberships
      .filter((m) => m.status === "approved")
      .map((m) => m.communityId);

    if (approvedCommunityIds.length === 0) return [];

    const posts = await this.communityPostRepository.findByCommunityIds(approvedCommunityIds);
    if (posts.length === 0) return [];

    const communityIds = [...new Set(posts.map((p) => p.communityId))];
    const authorIds = [...new Set(posts.map((p) => p.authorId))];

    const [communities, authors] = await Promise.all([
      Promise.all(communityIds.map((id) => this.communityRepository.findById(id))),
      Promise.all(authorIds.map((id) => this.userRepository.findById(id))),
    ]);

    const communityMap = new Map(communities.filter((c) => !!c).map((c) => [c!.id, c!.name]));
    const authorMap = new Map(
      authors.filter((u) => !!u).map((u) => [u!.id, { name: u!.fullName, imageUrl: u!.profileImageUrl }]),
    );

    const interactions = await this.communityPostRepository.enrichPostsWithInteractions(posts, requesterUserId);
    const interactionMap = new Map(interactions.map((i) => [i.postId, i]));

    return posts.map((post) => {
      const authorInfo = authorMap.get(post.authorId);
      const interaction = interactionMap.get(post.id) ?? { likesCount: 0, likedByMe: false, commentsCount: 0 };
      return {
        ...post.toPrimitives(),
        communityName: communityMap.get(post.communityId) ?? "Comunidad",
        authorName: authorInfo?.name ?? "Usuario",
        authorImageUrl: authorInfo?.imageUrl ?? undefined,
        likesCount: interaction.likesCount,
        likedByMe: interaction.likedByMe,
        commentsCount: interaction.commentsCount,
      };
    });
  }
}
