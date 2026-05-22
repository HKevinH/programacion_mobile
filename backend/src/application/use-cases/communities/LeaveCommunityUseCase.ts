import { inject, injectable } from "tsyringe";
import { CommunityMemberRepository } from "domain/repositories/CommunityMemberRepository";
import { Logger } from "shared/logger/Logger";

@injectable()
export class LeaveCommunityUseCase {
  constructor(
    @inject("CommunityMemberRepository")
    private readonly communityMemberRepository: CommunityMemberRepository,
    @inject("Logger")
    private readonly logger: Logger,
  ) {}

  async execute(userId: string, communityId: string): Promise<void> {
    const member = await this.communityMemberRepository.findByCommunityAndUser(communityId, userId);
    if (!member || member.status !== "approved") {
      throw new Error("You are not a member of this community");
    }

    if (member.role === "admin") {
      const allMembers = await this.communityMemberRepository.findByCommunityId(communityId);
      const approvedAdmins = allMembers.filter((m) => m.role === "admin" && m.status === "approved");

      if (approvedAdmins.length === 1) {
        // Auto-promote the oldest non-admin approved member before leaving
        const otherMembers = allMembers.filter((m) => m.userId !== userId && m.status === "approved");
        if (otherMembers.length > 0) {
          const nextAdmin = otherMembers.sort((a, b) => a.joinedAt.getTime() - b.joinedAt.getTime())[0];
          nextAdmin.makeAdmin();
          await this.communityMemberRepository.save(nextAdmin);
          this.logger.info(`[LeaveCommunity] Auto-promoted user ${nextAdmin.userId} to admin in community ${communityId}`);
        }
        // If no other members, leave without replacement (community becomes empty)
      }
    }

    await this.communityMemberRepository.remove(communityId, userId);
    this.logger.info(`[LeaveCommunity] User ${userId} left community ${communityId}`);
  }
}
