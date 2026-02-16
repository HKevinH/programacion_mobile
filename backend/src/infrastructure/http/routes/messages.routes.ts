import { Router } from "express";
import { container } from "tsyringe";
import { MessageController } from "../../../interfaces/http/MessageController";
import { validateBody , validateRequest } from "../middleware/validationMiddleware";
import { createMessageSchema } from "../../../application/schemas/message.schema";
import { firebaseAuthMiddleware } from "../middleware/authMiddleware";

export function createMessageRoutes(): Router {
    const router = Router();
    const controller = container.resolve(MessageController);

    router.post(
        "/messages",
        firebaseAuthMiddleware(),
        // validateBody(createMessageSchema),
        (req, res, next) => controller.sendMessage(req, res, next)
    );

    router.get(
        "/messages/:userId",
        firebaseAuthMiddleware(),
        (req, res, next) => controller.getMessages(req, res, next)
    );

    router.get(
        "/messages/active",
        firebaseAuthMiddleware(),
        (req, res, next) => controller.getActiveChats(req, res)
    );
    return router;
}
