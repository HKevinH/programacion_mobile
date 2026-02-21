import { Router } from "express";
import { container } from "tsyringe";
import { MessageController } from "@interfaces/http/MessageController";
import { validateBody } from "../middleware/validationMiddleware";
import { createMessageSchema } from "../../../application/schemas/message.schema";
import { firebaseAuthMiddleware } from "../middleware/authMiddleware";

export function createMessageRoutes(): Router {
  const router = Router();
  const messagesController = container.resolve(MessageController);

  router.post(
    "/messages",
    firebaseAuthMiddleware(),
    validateBody(createMessageSchema),
    (req, res, next) => messagesController.sendMessage(req, res, next),
  );

  router.get("/messages/active", firebaseAuthMiddleware(), (req, res, next) =>
    messagesController.getActiveChats(req, res, next),
  );

  router.get("/messages/:userId", firebaseAuthMiddleware(), (req, res, next) =>
    messagesController.getMessages(req, res, next),
  );
  return router;
}
