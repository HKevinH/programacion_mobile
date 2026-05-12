import { inject, injectable } from "tsyringe";
import { CommunityCommentDTO } from "application/dto/CommunityDTO";
import { CommunityPostRepository } from "domain/repositories/CommunityPostRepository";
import { CommunityMemberRepository } from "domain/repositories/CommunityMemberRepository";
import { UserRepository } from "domain/repositories/UserRepository";

@injectable()
export class GetCommentsUseCase {
  constructor(
    @inject("CommunityPostRepository")
    private readonly communityPostRepository: CommunityPostRepository,
    @inject("CommunityMemberRepository")
    private readonly communityMemberRepository: CommunityMemberRepository,
    @inject("UserRepository")
    private readonly userRepository: UserRepository,
  ) {}

  async execute(requesterUserId: string, communityId: string, postId: string): Promise<CommunityCommentDTO[]> {
    const requesterMember = await this.communityMemberRepository.findByCommunityAndUser(communityId, requesterUserId);
    if (!requesterMember || requesterMember.status !== "approved") {
      throw new Error("Only approved members can view comments");
    }

    const comments = await this.communityPostRepository.getComments(postId);
    if (comments.length === 0) return [];

    const authorIds = [...new Set(comments.map((c) => c.authorId))];
    const users = await Promise.all(authorIds.map((id) => this.userRepository.findById(id)));
    const userMap = new Map(
      users.filter((u) => !!u).map((u) => [u!.id, { name: u!.fullName, imageUrl: u!.profileImageUrl }]),
    );

    return comments.map((c) => {
      const userInfo = userMap.get(c.authorId);
      return {
        id: c.id,
        postId: c.postId,
        authorId: c.authorId,
        authorName: userInfo?.name ?? "Usuario",
        authorImageUrl: userInfo?.imageUrl ?? undefined,
        content: c.content,
        createdAt: c.createdAt,
      };
    });
  }
}
