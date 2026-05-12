import { inject, injectable } from "tsyringe";
import { CommunityPostDTO } from "application/dto/CommunityDTO";
import { CommunityPostRepository } from "domain/repositories/CommunityPostRepository";
import { CommunityMemberRepository } from "domain/repositories/CommunityMemberRepository";
import { UserRepository } from "domain/repositories/UserRepository";

@injectable()
export class GetCommunityPostsUseCase {
  constructor(
    @inject("CommunityPostRepository")
    private readonly communityPostRepository: CommunityPostRepository,
    @inject("CommunityMemberRepository")
    private readonly communityMemberRepository: CommunityMemberRepository,
    @inject("UserRepository")
    private readonly userRepository: UserRepository,
  ) {}

  async execute(requesterUserId: string, communityId: string): Promise<CommunityPostDTO[]> {
    const requesterMember = await this.communityMemberRepository.findByCommunityAndUser(communityId, requesterUserId);
    if (!requesterMember || requesterMember.status !== "approved") {
      throw new Error("Only approved members can view community posts");
    }

    const posts = await this.communityPostRepository.findByCommunityId(communityId);
    if (posts.length === 0) return [];

    const authorIds = [...new Set(posts.map((p) => p.authorId))];
    const authors = await Promise.all(authorIds.map((id) => this.userRepository.findById(id)));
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
        authorName: authorInfo?.name ?? "Usuario",
        authorImageUrl: authorInfo?.imageUrl ?? undefined,
        likesCount: interaction.likesCount,
        likedByMe: interaction.likedByMe,
        commentsCount: interaction.commentsCount,
      };
    });
  }
}
