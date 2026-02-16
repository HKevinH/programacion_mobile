import { FriendRepository } from "domain/repositories/FriendRepository";
import { inject, injectable } from "tsyringe";

@injectable()
export class RejectFriendRequestUseCase {
    constructor(
        @inject('FriendRepository') private friendRepository: FriendRepository
    ) { }

    async execute(requestId: string, receiverId: string): Promise<void> {
        const request = await this.friendRepository.findById(requestId);
        if (!request) {
            throw new Error('Solicitud de amistad no encontrada');
        }
        if (request.receiverId !== receiverId) {
            throw new Error('No tienes permiso para rechazar esta solicitud');
        }
        request.reject();
        await this.friendRepository.updateStatus(request);
    }
}