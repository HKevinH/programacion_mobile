import { FriendRequest } from "domain/entities/FriendRequest";
import { FriendRepository } from "domain/repositories/FriendRepository";
import { inject, injectable } from "tsyringe";

@injectable()
export class GetPendingRequestsUseCase {
    constructor(
        @inject('FriendRepository') private friendRepository: FriendRepository
    ) { }

    async execute(userId: string): Promise<FriendRequest[]> {
        return this.friendRepository.findPendingForUser(userId);
    }
}