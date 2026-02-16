import { FriendRequest } from "domain/entities/FriendRequest";
import { FriendRepository } from "domain/repositories/FriendRepository";
import { inject, injectable } from "tsyringe";

/**
 * @title GetSentRequestsUseCase
 * @description Obtiene las solicitudes de amistad enviadas por un usuario.
 */
@injectable()
export class GetSentRequestsUseCase {
    constructor(
        @inject('FriendRepository') private friendRepository: FriendRepository
    ) { }

    async execute(userId: string): Promise<FriendRequest[]> {
        return this.friendRepository.findSentByUser(userId);
    }
}
