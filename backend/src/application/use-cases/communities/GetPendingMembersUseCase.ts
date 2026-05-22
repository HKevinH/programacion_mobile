import { inject, injectable } from "tsyringe";
import { CommunityMemberDTO } from "application/dto/CommunityDTO";
import { CommunityMemberRepository } from "domain/repositories/CommunityMemberRepository";
import { UserRepository } from "domain/repositories/UserRepository";

@injectable()
export class GetPendingMembersUseCase {
  constructor(
    @inject("CommunityMemberRepository")
    private readonly communityMemberRepository: CommunityMemberRepository,
    @inject("UserRepository")
    private readonly userRepository: UserRepository,
  ) { }

  async execute(requesterUserId: string, communityId: string): Promise<CommunityMemberDTO[]> {
    const requesterMember = await this.communityMemberRepository.findByCommunityAndUser(communityId, requesterUserId);
    if (!requesterMember || requesterMember.role !== "admin") {
      throw new Error("Only admins can view pending join requests");
    }

    const members = await this.communityMemberRepository.findByCommunityId(communityId);
    const pending = members.filter((m) => m.status === "pending");

    if (pending.length === 0) return [];

    const userIds = pending.map((m) => m.userId);
    const users = await Promise.all(userIds.map((id) => this.userRepository.findById(id)));
    const userMap = new Map(
      users.filter((u) => !!u).map((u) => [u!.id, { name: u!.fullName, imageUrl: u!.profileImageUrl }]),
    );

    return pending.map((m) => {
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
