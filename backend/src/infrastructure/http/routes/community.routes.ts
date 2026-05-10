import { Router } from "express";
import { CommunityController } from "../controllers/CommunityController";
import { firebaseAuthMiddleware } from "../middleware/authMiddleware";

export function createCommunityRoutes(): Router {
  const router = Router();
  const controller = new CommunityController();

  router.use(firebaseAuthMiddleware());

  // Global Feed
  router.get("/communities/feed", controller.getFeed.bind(controller));

  // Community Management
  router.post("/communities", controller.createCommunity.bind(controller));
  router.get("/communities", controller.getCommunities.bind(controller));
  router.get("/communities/:id", controller.getCommunityDetails.bind(controller));

  // Membership
  router.post("/communities/:id/join", controller.joinCommunity.bind(controller));
  router.post("/communities/:id/members/:memberId/approve", controller.approveJoinRequest.bind(controller));

  // Posts
  router.post("/communities/:id/posts", controller.createPost.bind(controller));
  router.get("/communities/:id/posts", controller.getPosts.bind(controller));

  return router;
}
