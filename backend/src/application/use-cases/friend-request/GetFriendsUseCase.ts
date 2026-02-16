import { FriendRequest } from "domain/entities/FriendRequest";
import { FriendRepository } from "domain/repositories/FriendRepository";
import { inject, injectable } from "tsyringe";

/**
 * @title GetFriendsUseCase
 * @description Obtiene la lista de amigos de un usuario.
 */
@injectable()
export class GetFriendsUseCase {
    constructor(
        @inject('FriendRepository') private friendRepository: FriendRepository
    ) { }

    async execute(userId: string): Promise<FriendRequest[]> {
        return this.friendRepository.findFriends(userId);
    }
}
