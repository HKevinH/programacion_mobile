import { NextFunction, Response } from "express";
import { AuthenticatedRequest } from "infrastructure/http/middleware/authMiddleware";
import { injectable, inject } from "tsyringe";
import { GetActiveChatsUseCase } from "application/use-cases/message/GetActiveChatsUseCase";
import {
  UserNotAuthorized,
  UserNotFoundError,
  ValidationError,
} from "domain/errors/DomainErrors";
import { SendMessageUseCase } from "application/use-cases/message/SendMessageUseCase";
import { GetMessagesBetweenUsersUseCase } from "application/use-cases/message/GetMessagesBetweenUsersUseCase";
import { createMessageSchema } from "application/schemas/message.schema";
import { SocketGateway } from "infrastructure/websocket/SocketGateway";

@injectable()
export class MessageController {
  constructor(
    @inject(SendMessageUseCase)
    private readonly sendMessageUseCase: SendMessageUseCase,
    @inject(GetMessagesBetweenUsersUseCase)
    private readonly getMessagesBetweenUsersUseCase: GetMessagesBetweenUsersUseCase,
    @inject(GetActiveChatsUseCase)
    private readonly getActiveChatsUseCase: GetActiveChatsUseCase,
  ) { }

  async sendMessage(
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction,
  ) {
    try {
      const senderId = req?.user?.uid;
      if (!senderId) {
        throw new UserNotAuthorized("User not authenticated");
      }
      const parsed = createMessageSchema.safeParse(req.body);
      if (!parsed.success) {
        throw new ValidationError(
          "Validation failed",
          parsed.error.issues.map((issue) => ({
            field: issue.path.join("."),
            message: issue.message,
            code: issue.code,
          })),
        );
      }

      const message = await this.sendMessageUseCase.execute(senderId, parsed.data);

      SocketGateway.emitMessageCreated(senderId, parsed.data.receiverId, {
        data: message,
      });

      res.status(201).json({ success: true, data: message });
    } catch (error) {
      next(error);
    }
  }

  async getMessages(
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction,
  ) {
    try {
      const userId = req?.user?.uid;
      if (!userId) {
        throw new UserNotFoundError("Authenticated user not found");
      }

      const rawFriendId = req.params.userId;
      const friendId = Array.isArray(rawFriendId)
        ? rawFriendId[0]
        : rawFriendId;
      if (!friendId) {
        throw new ValidationError("Validation failed", [
          { field: "params.userId", message: "Required", code: "custom" },
        ]);
      }

      const messages = await this.getMessagesBetweenUsersUseCase.execute(
        userId,
        friendId,
      );

      if (messages.readMessageIds && messages.readMessageIds.length > 0) {
        SocketGateway.emitMessagesRead({
          readerId: userId,
          peerId: friendId,
          messageIds: messages.readMessageIds,
        });
      }

      res.status(200).json({ success: true, data: messages });
    } catch (error) {
      next(error);
    }
  }

  async getActiveChats(
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction,
  ) {
    try {
      const userId = req?.user?.uid;
      if (!userId) {
        throw new UserNotFoundError("Authenticated user not found");
      }
      const chats = await this.getActiveChatsUseCase.execute(userId);
      res.status(200).json({ success: true, data: { chats } });
    } catch (error) {
      next(error);
    }
  }
}
