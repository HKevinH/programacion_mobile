import { Router } from "express";
import { container } from "tsyringe";
import { FriendController } from "@interfaces/http/FriendController";
import { firebaseAuthMiddleware } from "../middleware/authMiddleware";
import {
  validateBody,
  validateParams,
} from "../middleware/validationMiddleware";
import {
  SendFriendSchema,
  AcceptFriendRequestSchema,
  RejectFriendRequestSchema,
  RemoveFriendSchema,
} from "@application/schemas/friends.schema";

export function createFriendRoutes(): Router {
  const router = Router();
  const friendsController = container.resolve(FriendController);

  router.get("/friends", firebaseAuthMiddleware(), (req, res, next) =>
    friendsController.getFriends(req, res, next),
  );
  router.get("/friends/pending", firebaseAuthMiddleware(), (req, res, next) =>
    friendsController.getPendingRequests(req, res, next),
  );
  router.get("/friends/sent", firebaseAuthMiddleware(), (req, res, next) =>
    friendsController.getSentRequests(req, res, next),
  );

  router.post(
    "/friends/send-request",
    firebaseAuthMiddleware(),
    validateBody(SendFriendSchema),
    (req, res, next) => friendsController.sendFriendRequest(req, res, next),
  );
  router.post(
    "/friends/accept-request",
    firebaseAuthMiddleware(),
    validateBody(AcceptFriendRequestSchema),
    (req, res, next) => friendsController.acceptFriendRequest(req, res, next),
  );
  router.post(
    "/friends/reject-request",
    firebaseAuthMiddleware(),
    validateBody(RejectFriendRequestSchema),
    (req, res, next) => friendsController.rejectFriendRequest(req, res, next),
  );

  router.delete(
    "/friends/remove/:id",
    firebaseAuthMiddleware(),
    validateParams(RemoveFriendSchema),
    (req, res, next) => friendsController.removeFriend(req, res, next),
  );

  return router;
}
