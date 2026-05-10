import { Request, Response } from "express";
import { container } from "tsyringe";
import { CreateCommunityUseCase } from "application/use-cases/communities/CreateCommunityUseCase";
import { JoinCommunityUseCase } from "application/use-cases/communities/JoinCommunityUseCase";
import { ApproveJoinRequestUseCase } from "application/use-cases/communities/ApproveJoinRequestUseCase";
import { CreateCommunityPostUseCase } from "application/use-cases/communities/CreateCommunityPostUseCase";
import { GetCommunityPostsUseCase } from "application/use-cases/communities/GetCommunityPostsUseCase";
import { GetUserFeedPostsUseCase } from "application/use-cases/communities/GetUserFeedPostsUseCase";
import { GetCommunitiesUseCase } from "application/use-cases/communities/GetCommunitiesUseCase";
import { GetCommunityDetailsUseCase } from "application/use-cases/communities/GetCommunityDetailsUseCase";

export class CommunityController {
  async createCommunity(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user!.uid;
      const useCase = container.resolve(CreateCommunityUseCase);
      const result = await useCase.execute(userId, req.body);
      res.status(201).json(result);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }

  async joinCommunity(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user!.uid;
      const communityId = req.params.id;
      const useCase = container.resolve(JoinCommunityUseCase);
      const result = await useCase.execute(userId, communityId);
      res.status(200).json(result);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }

  async approveJoinRequest(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user!.uid;
      const communityId = req.params.id;
      const memberIdToApprove = req.params.memberId;
      const useCase = container.resolve(ApproveJoinRequestUseCase);
      await useCase.execute(userId, communityId, memberIdToApprove);
      res.status(200).json({ success: true });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }

  async createPost(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user!.uid;
      const communityId = req.params.id;
      const useCase = container.resolve(CreateCommunityPostUseCase);
      const result = await useCase.execute(userId, communityId, req.body);
      res.status(201).json(result);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }

  async getPosts(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user!.uid;
      const communityId = req.params.id;
      const useCase = container.resolve(GetCommunityPostsUseCase);
      const result = await useCase.execute(userId, communityId);
      res.status(200).json(result);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }

  async getFeed(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user!.uid;
      const useCase = container.resolve(GetUserFeedPostsUseCase);
      const result = await useCase.execute(userId);
      res.status(200).json(result);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }

  async getCommunities(req: Request, res: Response): Promise<void> {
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

  async getCommunityDetails(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user!.uid;
      const communityId = req.params.id;
      const useCase = container.resolve(GetCommunityDetailsUseCase);
      const result = await useCase.execute(userId, communityId);
      res.status(200).json(result);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }
}
