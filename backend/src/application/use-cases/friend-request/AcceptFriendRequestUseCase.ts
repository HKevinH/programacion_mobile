import { FriendRepository } from "domain/repositories/FriendRepository";
import { inject, injectable } from "tsyringe";

@injectable()
export class AcceptFriendRequestUseCase {
    constructor(
        @inject('FriendRepository') private friendRepository: FriendRepository
    ) { }

    async execute(requestId: string, receiverId: string): Promise<void> {
        const request = await this.friendRepository.findById(requestId);
        if (!request) {
            throw new Error('Solicitud de amistad no encontrada');
        }
        if (request.receiverId !== receiverId) {
            throw new Error('No tienes permiso para aceptar esta solicitud');
        }
        request.accept();
        await this.friendRepository.updateStatus(request);
    }
}