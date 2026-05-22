import { Response } from "express";
import { container } from "tsyringe";
import { v4 as uuidv4 } from "uuid";
import { FirebaseInitializer } from "infrastructure/config/firebase";
import { AuthenticatedRequest } from "@infrastructure/http/middleware/authMiddleware";
import { CreateCommunityUseCase } from "application/use-cases/communities/CreateCommunityUseCase";
import { JoinCommunityUseCase } from "application/use-cases/communities/JoinCommunityUseCase";
import { ApproveJoinRequestUseCase } from "application/use-cases/communities/ApproveJoinRequestUseCase";
import { CreateCommunityPostUseCase } from "application/use-cases/communities/CreateCommunityPostUseCase";
import { GetCommunityPostsUseCase } from "application/use-cases/communities/GetCommunityPostsUseCase";
import { GetUserFeedPostsUseCase } from "application/use-cases/communities/GetUserFeedPostsUseCase";
import { GetCommunitiesUseCase } from "application/use-cases/communities/GetCommunitiesUseCase";
import { GetCommunityDetailsUseCase } from "application/use-cases/communities/GetCommunityDetailsUseCase";
import { GetCommunityMembersUseCase } from "application/use-cases/communities/GetCommunityMembersUseCase";
import { GetPendingMembersUseCase } from "application/use-cases/communities/GetPendingMembersUseCase";
import { DeleteCommunityPostUseCase } from "application/use-cases/communities/DeleteCommunityPostUseCase";
import { ToggleLikePostUseCase } from "application/use-cases/communities/ToggleLikePostUseCase";
import { AddCommentUseCase } from "application/use-cases/communities/AddCommentUseCase";
import { GetCommentsUseCase } from "application/use-cases/communities/GetCommentsUseCase";
import { UpdateCommunityUseCase } from "application/use-cases/communities/UpdateCommunityUseCase";
import { LeaveCommunityUseCase } from "application/use-cases/communities/LeaveCommunityUseCase";

const MIME_TO_EXT: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

export class CommunityController {
  async createCommunity(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const userId = req.user!.uid;
      const useCase = container.resolve(CreateCommunityUseCase);
      const result = await useCase.execute(userId, req.body);
      res.status(201).json(result);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }

  async joinCommunity(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const userId = req.user!.uid;
      const communityId = String(req.params['id']);
      const useCase = container.resolve(JoinCommunityUseCase);
      const result = await useCase.execute(userId, communityId);
      res.status(200).json(result);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }

  async approveJoinRequest(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const userId = req.user!.uid;
      const communityId = String(req.params['id']);
      const memberIdToApprove = String(req.params['memberId']);
      const useCase = container.resolve(ApproveJoinRequestUseCase);
      await useCase.execute(userId, communityId, memberIdToApprove);
      res.status(200).json({ success: true });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }

  async createPost(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const userId = req.user!.uid;
      const communityId = String(req.params['id']);
      const useCase = container.resolve(CreateCommunityPostUseCase);
      const result = await useCase.execute(userId, communityId, req.body);
      res.status(201).json(result);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }

  async getPosts(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const userId = req.user!.uid;
      const communityId = String(req.params['id']);
      const useCase = container.resolve(GetCommunityPostsUseCase);
      const result = await useCase.execute(userId, communityId);
      res.status(200).json(result);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }

  async deletePost(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const userId = req.user!.uid;
      const communityId = String(req.params['id']); const postId = String(req.params['postId']);
      const useCase = container.resolve(DeleteCommunityPostUseCase);
      await useCase.execute(userId, communityId, postId);
      res.status(200).json({ success: true });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }

  async toggleLike(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const userId = req.user!.uid;
      const communityId = String(req.params['id']); const postId = String(req.params['postId']);
      const useCase = container.resolve(ToggleLikePostUseCase);
      const result = await useCase.execute(userId, communityId, postId);
      res.status(200).json(result);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }

  async addComment(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const userId = req.user!.uid;
      const communityId = String(req.params['id']); const postId = String(req.params['postId']);
      const { content } = req.body;
      const useCase = container.resolve(AddCommentUseCase);
      const result = await useCase.execute(userId, communityId, postId, content);
      res.status(201).json(result);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }

  async getComments(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const userId = req.user!.uid;
      const communityId = String(req.params['id']); const postId = String(req.params['postId']);
      const useCase = container.resolve(GetCommentsUseCase);
      const result = await useCase.execute(userId, communityId, postId);
      res.status(200).json(result);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }

  async updateCommunity(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const userId = req.user!.uid;
      const communityId = String(req.params['id']);
      const useCase = container.resolve(UpdateCommunityUseCase);
      const result = await useCase.execute(userId, communityId, req.body);
      res.status(200).json(result);
    } catch (error: any) {
      const status = error.message?.includes("Only admins") ? 403 : 400;
      res.status(status).json({ error: error.message });
    }
  }

  async uploadPostImage(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const userId = req.user!.uid;
      if (!req.file) {
        res.status(400).json({ error: "No image file provided" });
        return;
      }

      const storage = FirebaseInitializer.getStorage();
      const bucket = storage.bucket();
      const ext = MIME_TO_EXT[req.file.mimetype] ?? "bin";
      const safeName = req.file.originalname
        .replace(/\s+/g, "_")
        .replace(/[^a-zA-Z0-9._-]/g, "");
      const fileName = `${Date.now()}-${safeName || "post-image"}.${ext}`;
      const filePath = `communities/posts/${userId}/${fileName}`;
      const downloadToken = uuidv4();

      const fileRef = bucket.file(filePath);
      await fileRef.save(req.file.buffer, {
        metadata: {
          contentType: req.file.mimetype,
          metadata: { firebaseStorageDownloadTokens: downloadToken },
        },
        resumable: false,
        public: false,
      });

      const imageUrl = `https://firebasestorage.googleapis.com/v0/b/${bucket.name}/o/${encodeURIComponent(filePath)}?alt=media&token=${downloadToken}`;
      res.status(200).json({ imageUrl });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  async getFeed(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const userId = req.user!.uid;
      const useCase = container.resolve(GetUserFeedPostsUseCase);
      const result = await useCase.execute(userId);
      res.status(200).json(result);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }

  async getCommunities(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const userId = req.user!.uid;
      const query = req.query.q as string;
      const useCase = container.resolve(GetCommunitiesUseCase);
      const result = await useCase.execute(userId, query);
      res.status(200).json(result);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }

  async getCommunityDetails(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const userId = req.user!.uid;
      const communityId = String(req.params['id']);
      const useCase = container.resolve(GetCommunityDetailsUseCase);
      const result = await useCase.execute(userId, communityId);
      res.status(200).json(result);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }

  async getMembers(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const userId = req.user!.uid;
      const communityId = String(req.params['id']);
      const useCase = container.resolve(GetCommunityMembersUseCase);
      const result = await useCase.execute(userId, communityId);
      res.status(200).json(result);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }

  async getPendingMembers(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const userId = req.user!.uid;
      const communityId = String(req.params['id']);
      const useCase = container.resolve(GetPendingMembersUseCase);
      const result = await useCase.execute(userId, communityId);
      res.status(200).json(result);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }

  async leaveCommunity(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const userId = req.user!.uid;
      const communityId = String(req.params['id']);
      const useCase = container.resolve(LeaveCommunityUseCase);
      await useCase.execute(userId, communityId);
      res.status(200).json({ success: true });
    } catch (error: any) {
      const status = error.message === "ONLY_ADMIN" ? 403 : 400;
      res.status(status).json({ error: error.message });
    }
  }
}
