import { Router } from "express";
import { container } from "tsyringe";
import { firebaseAuthMiddleware } from "../middleware/authMiddleware";
import { validateBody, validateParams } from "../middleware/validationMiddleware";
import { PushTokenController } from "interfaces/http/PushTokenController";
import {
  registerPushTokenSchema,
  unregisterPushTokenParamSchema,
} from "application/schemas/push.schema";

export function createPushRoutes(): Router {
  const router = Router();
  const pushTokenController = container.resolve(PushTokenController);

  router.post(
    "/push/tokens",
    firebaseAuthMiddleware(),
    validateBody(registerPushTokenSchema),
    (req, res, next) => pushTokenController.registerToken(req, res, next),
  );

  router.delete(
    "/push/tokens/:token",
    firebaseAuthMiddleware(),
    validateParams(unregisterPushTokenParamSchema),
    (req, res, next) => pushTokenController.removeToken(req, res, next),
  );

  return router;
}
