import { inject, injectable } from "tsyringe";
import { CommunityMemberDTO } from "application/dto/CommunityDTO";
import { CommunityMemberRepository } from "domain/repositories/CommunityMemberRepository";
import { UserRepository } from "domain/repositories/UserRepository";

@injectable()
export class GetCommunityMembersUseCase {
  constructor(
    @inject("CommunityMemberRepository")
    private readonly communityMemberRepository: CommunityMemberRepository,
    @inject("UserRepository")
    private readonly userRepository: UserRepository,
  ) { }

  async execute(requesterUserId: string, communityId: string): Promise<CommunityMemberDTO[]> {
    const requesterMember = await this.communityMemberRepository.findByCommunityAndUser(communityId, requesterUserId);
    if (!requesterMember || requesterMember.status !== "approved") {
      throw new Error("Only approved members can view the member list");
    }

    const members = await this.communityMemberRepository.findByCommunityId(communityId);
    const approved = members.filter((m) => m.status === "approved");

    const userIds = approved.map((m) => m.userId);
    const users = await Promise.all(userIds.map((id) => this.userRepository.findById(id)));
    const userMap = new Map(
      users.filter((u) => !!u).map((u) => [u!.id, { name: u!.fullName, imageUrl: u!.profileImageUrl }]),
    );

    return approved.map((m) => {
      const userInfo = userMap.get(m.userId);
      return {
        id: m.id,
        communityId: m.communityId,
        userId: m.userId,
        role: m.role,
        status: m.status,
        userName: userInfo?.name,
        userImageUrl: userInfo?.imageUrl ?? undefined,
        joinedAt: m.joinedAt,
      };
    });
  }
}
