import { Request, Response, NextFunction } from "express";
import { inject, injectable } from "tsyringe";
import { SendMessageUseCase } from "../../application/use-cases/message/SendMessageUseCase";
import { GetMessagesBetweenUsersUseCase } from "../../application/use-cases/message/GetMessagesBetweenUsersUseCase";
import { GetActiveChatsUseCase } from "../../application/use-cases/message/GetActiveChatsUseCase";
import { AuthenticatedRequest } from "../../infrastructure/http/middleware/authMiddleware";

@injectable()
export class MessageController {
    constructor(
        @inject(SendMessageUseCase) private readonly sendMessageUseCase: SendMessageUseCase,
        @inject(GetMessagesBetweenUsersUseCase) private readonly getMessagesBetweenUsersUseCase: GetMessagesBetweenUsersUseCase,
        @inject(GetActiveChatsUseCase) private readonly getActiveChatsUseCase: GetActiveChatsUseCase
    ) {}
    async getActiveChats(req: AuthenticatedRequest, res: Response): Promise<void> {
        try {
            const userId = req.user!.uid;
            const result = await this.getActiveChatsUseCase.execute(userId);
            res.status(200).json({ success: true, data: result });
        } catch (error) {
            res.status(500).json({ error: 'Error al obtener chats activos', details: error.message });
        }
    }

    async sendMessage(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
        try {
            const senderId = req.user!.uid;
            const dto = req.body;
            const result = await this.sendMessageUseCase.execute(senderId, dto);
            res.status(201).json({ success: true, data: result });
        } catch (error) {
            next(error);
        }
    }

    async getMessages(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
        try {
            const userA = req.user!.uid;
            const userB = req.params.userId as string;
            const result = await this.getMessagesBetweenUsersUseCase.execute(userA, userB);
            res.status(200).json({ success: true, data: result });
        } catch (error) {
            next(error);
        }
    }
}
