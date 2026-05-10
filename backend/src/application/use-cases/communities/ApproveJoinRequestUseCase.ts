import { inject, injectable } from "tsyringe";
import { CommunityMemberRepository } from "domain/repositories/CommunityMemberRepository";
import { Logger } from "shared/logger/Logger";

@injectable()
export class ApproveJoinRequestUseCase {
  constructor(
    @inject("CommunityMemberRepository")
    private readonly communityMemberRepository: CommunityMemberRepository,
    @inject("Logger")
    private readonly logger: Logger,
  ) {}

  async execute(requesterUserId: string, communityId: string, memberIdToApprove: string): Promise<void> {
    const requesterMember = await this.communityMemberRepository.findByCommunityAndUser(communityId, requesterUserId);
    if (!requesterMember || requesterMember.role !== "admin") {
      throw new Error("Only admins can approve join requests");
    }

    const memberToApprove = await this.communityMemberRepository.findById(memberIdToApprove);
    if (!memberToApprove || memberToApprove.communityId !== communityId) {
      throw new Error("Member request not found");
    }

    if (memberToApprove.status === "approved") {
      throw new Error("Member is already approved");
    }

    memberToApprove.approve();
    await this.communityMemberRepository.save(memberToApprove);

    this.logger.info(`[ApproveJoinRequest] Admin ${requesterUserId} approved member ${memberToApprove.userId} in community ${communityId}`);
  }
}
