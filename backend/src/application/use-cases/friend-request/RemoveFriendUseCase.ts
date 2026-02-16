import { FriendRepository } from "domain/repositories/FriendRepository";
import { inject, injectable } from "tsyringe";

@injectable()
export class RemoveFriendUseCase {
    constructor(
        @inject('FriendRepository') private friendRepository: FriendRepository
    ) { }

    async execute(userId: string, friendId: string): Promise<void> {
        const areFriends = await this.friendRepository.areFriends(userId, friendId);
        if (!areFriends) {
            throw new Error('Estos usuarios no son amigos');
        }
        await this.friendRepository.removeFriendship(userId, friendId);
    }
}