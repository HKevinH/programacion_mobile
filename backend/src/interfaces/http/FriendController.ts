


/**
 * Controlador para manejar las operaciones relacionadas con amigos.
 */

import { AcceptFriendRequestUseCase } from "application/use-cases/friend-request/AcceptFriendRequestUseCase";
import { GetPendingRequestsUseCase } from "application/use-cases/friend-request/GetPendingRequestsUseCase";
import { GetSentRequestsUseCase } from "application/use-cases/friend-request/GetSentRequestsUseCase";
import { GetFriendsUseCase } from "application/use-cases/friend-request/GetFriendsUseCase";
import { RejectFriendRequestUseCase } from "application/use-cases/friend-request/RejectFriendRequestUseCase";
import { RemoveFriendUseCase } from "application/use-cases/friend-request/RemoveFriendUseCase";
import { SendFriendRequestUseCase } from "application/use-cases/friend-request/SendFriendRequestUseCase";
import { NextFunction, Response } from "express";
import { injectable, inject } from "tsyringe";
import { AuthenticatedRequest } from "../../infrastructure/http/middleware/authMiddleware";

@injectable()
export class FriendController {
    constructor(
        @inject(SendFriendRequestUseCase) private readonly sendFriendRequestUseCase: SendFriendRequestUseCase,
        @inject(AcceptFriendRequestUseCase) private readonly acceptFriendRequestUseCase: AcceptFriendRequestUseCase,
        @inject(GetPendingRequestsUseCase) private readonly getPendingRequestsUseCase: GetPendingRequestsUseCase,
        @inject(GetSentRequestsUseCase) private readonly getSentRequestsUseCase: GetSentRequestsUseCase,
        @inject(GetFriendsUseCase) private readonly getFriendsUseCase: GetFriendsUseCase,
        @inject(RejectFriendRequestUseCase) private readonly rejectFriendRequestUseCase: RejectFriendRequestUseCase,
        @inject(RemoveFriendUseCase) private readonly removeFriendUseCase: RemoveFriendUseCase

    ) { }

    async sendFriendRequest(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
        try {
            const senderId = req.user!.uid;
            const { to: receiverId } = req.body;
            await this.sendFriendRequestUseCase.execute(senderId, receiverId);
            res.status(200).json({ success: true, message: 'Solicitud de amistad enviada' });
        } catch (error) {
            next(error);
        }
    }

    async acceptFriendRequest(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
        try {
            const receiverId = req.user!.uid;
            const { requestId } = req.body;
            await this.acceptFriendRequestUseCase.execute(requestId, receiverId);
            res.status(200).json({ success: true, message: 'Solicitud de amistad aceptada' });
        } catch (error) {
            next(error);
        }
    }

    async getPendingRequests(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
        try {
            const receiverId = req.user!.uid;
            const pendingRequests = await this.getPendingRequestsUseCase.execute(receiverId);
            res.status(200).json({ 
                success: true, 
                data: pendingRequests.map(r => r.toPrimitives()) 
            });
        } catch (error) {
            next(error);
        }
    }

    async removeFriend(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
        try {
            const userId = req.user!.uid;
            const friendId = req.params.id as string;
            await this.removeFriendUseCase.execute(userId, friendId);
            res.status(200).json({ success: true, message: 'Amigo eliminado' });
        } catch (error) {
            next(error);
        }
    }

    async rejectFriendRequest(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
        try {
            const receiverId = req.user!.uid;
            const { requestId } = req.body;
            await this.rejectFriendRequestUseCase.execute(requestId, receiverId);
            res.status(200).json({ success: true, message: 'Solicitud de amistad rechazada' });
        } catch (error) {
            next(error);
        }
    }

    async getSentRequests(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
        try {
            const senderId = req.user!.uid;
            const sentRequests = await this.getSentRequestsUseCase.execute(senderId);
            res.status(200).json({ 
                success: true, 
                data: sentRequests.map(r => r.toPrimitives()) 
            });
        } catch (error) {
            next(error);
        }
    }

    async getFriends(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
        try {
            const userId = req.user!.uid;
            const friends = await this.getFriendsUseCase.execute(userId);
            res.status(200).json({ 
                success: true, 
                data: friends.map(f => f.toPrimitives()) 
            });
        } catch (error) {
            next(error);
        }
    }
}