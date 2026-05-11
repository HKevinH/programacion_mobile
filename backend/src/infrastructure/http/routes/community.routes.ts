import { Router } from "express";
import { container } from "tsyringe";
import { CommunityController } from "../controllers/CommunityController";
import { firebaseAuthMiddleware } from "../middleware/authMiddleware";

/**
 * Factory function for community routes.
 * @description Registers community-related endpoints with proper priority.
 * Order: Specific Routes -> General Routes -> Parametric Routes
 */
export function createCommunityRoutes(): Router {
  const router = Router();
  const controller = container.resolve(CommunityController);

  router.use(firebaseAuthMiddleware());

  // --- Specific Routes (Highest Priority) ---
  // Must come before /communities/:id to avoid shadowing
  router.get("/communities/feed", (req, res) => controller.getFeed(req, res));

  // --- General Routes ---
  router.get("/communities", (req, res) => controller.getCommunities(req, res));
  router.post("/communities", (req, res) => controller.createCommunity(req, res));
  
  // --- Parametric Routes (Lowest Priority) ---
  router.get("/communities/:id", (req, res) => controller.getCommunityDetails(req, res));
  router.post("/communities/:id/join", (req, res) => controller.joinCommunity(req, res));
  router.post("/communities/:id/members/:memberId/approve", (req, res) => controller.approveJoinRequest(req, res));
  router.post("/communities/:id/posts", (req, res) => controller.createPost(req, res));
  router.get("/communities/:id/posts", (req, res) => controller.getPosts(req, res));

  return router;
}
