import { NextFunction, Request, Response, Router } from "express";
import { container } from "tsyringe";
import multer from "multer";
import { CommunityController } from "../controllers/CommunityController";
import { firebaseAuthMiddleware } from "../middleware/authMiddleware";

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowed = new Set(["image/jpeg", "image/png", "image/webp"]);
    if (!allowed.has(file.mimetype)) {
      cb(new Error("Only JPG, PNG and WEBP images are allowed"));
      return;
    }
    cb(null, true);
  },
});

function postImageUploadMiddleware(req: Request, res: Response, next: NextFunction) {
  upload.single("image")(req, res, (error: unknown) => {
    if (!error) { next(); return; }
    if (error instanceof multer.MulterError) {
      const message = error.code === "LIMIT_FILE_SIZE"
        ? "Image exceeds the maximum allowed size (5MB)"
        : error.message;
      res.status(400).json({ error: "VALIDATION_ERROR", message });
      return;
    }
    const message = error instanceof Error ? error.message : "Invalid file upload";
    res.status(400).json({ error: "VALIDATION_ERROR", message });
  });
}

export function createCommunityRoutes(): Router {
  const router = Router();
  const controller = container.resolve(CommunityController);

  router.use(firebaseAuthMiddleware());

  // --- Specific Routes (highest priority) ---
  router.get("/communities/feed", (req, res) => controller.getFeed(req, res));
  router.post("/communities/upload-image", postImageUploadMiddleware, (req, res) => controller.uploadPostImage(req, res));

  // --- General Routes ---
  router.get("/communities", (req, res) => controller.getCommunities(req, res));
  router.post("/communities", (req, res) => controller.createCommunity(req, res));

  // --- Parametric Routes ---
  router.get("/communities/:id", (req, res) => controller.getCommunityDetails(req, res));
  router.patch("/communities/:id", (req, res) => controller.updateCommunity(req, res));
  router.post("/communities/:id/join", (req, res) => controller.joinCommunity(req, res));
  router.delete("/communities/:id/leave", (req, res) => controller.leaveCommunity(req, res));

  // Members
  router.get("/communities/:id/members", (req, res) => controller.getMembers(req, res));
  router.get("/communities/:id/members/pending", (req, res) => controller.getPendingMembers(req, res));
  router.post("/communities/:id/members/:memberId/approve", (req, res) => controller.approveJoinRequest(req, res));

  // Posts
  router.post("/communities/:id/posts", (req, res) => controller.createPost(req, res));
  router.get("/communities/:id/posts", (req, res) => controller.getPosts(req, res));
  router.delete("/communities/:id/posts/:postId", (req, res) => controller.deletePost(req, res));
  router.post("/communities/:id/posts/:postId/like", (req, res) => controller.toggleLike(req, res));
  router.post("/communities/:id/posts/:postId/comments", (req, res) => controller.addComment(req, res));
  router.get("/communities/:id/posts/:postId/comments", (req, res) => controller.getComments(req, res));

  return router;
}
