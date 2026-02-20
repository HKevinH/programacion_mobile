import {
  CreateCourtInput,
  DiscoverCourtsQuery,
  UpdateCourtInput,
} from "application/schemas/court.schema";
import { CreateCourtUseCase } from "application/use-cases/courts/CreateCourtUseCase";
import { GetDiscoverCourtsUseCase } from "application/use-cases/courts/GetDiscoverCourtsUseCase";
import { GetCourtByIdUseCase } from "application/use-cases/courts/GetCourtByIdUseCase";
import { GetMyCourtsUseCase } from "application/use-cases/courts/GetMyCourtsUseCase";
import { GetRecentCourtsUseCase } from "application/use-cases/courts/GetRecentCourtsUseCase";
import { UpdateCourtUseCase } from "application/use-cases/courts/UpdateCourtUseCase";
import { NextFunction, Request, Response } from "express";
import { AuthenticatedRequest } from "infrastructure/http/middleware/authMiddleware";
import { inject, injectable } from "tsyringe";
import { UploadedCourtImageDTO } from "application/dto/CourtDTO";

@injectable()
export class CourtController {
  constructor(
    @inject(CreateCourtUseCase)
    private readonly createCourtUseCase: CreateCourtUseCase,
    @inject(GetMyCourtsUseCase)
    private readonly getMyCourtsUseCase: GetMyCourtsUseCase,
    @inject(GetCourtByIdUseCase)
    private readonly getCourtByIdUseCase: GetCourtByIdUseCase,
    @inject(GetRecentCourtsUseCase)
    private readonly getRecentCourtsUseCase: GetRecentCourtsUseCase,
    @inject(GetDiscoverCourtsUseCase)
    private readonly getDiscoverCourtsUseCase: GetDiscoverCourtsUseCase,
    @inject(UpdateCourtUseCase)
    private readonly updateCourtUseCase: UpdateCourtUseCase,
  ) {}

  async create(
    req: AuthenticatedRequest & Request<unknown, unknown, CreateCourtInput>,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const requesterUserId = req.user?.uid;
      if (!requesterUserId) {
        res.status(401).json({ success: false, message: "User not authenticated" });
        return;
      }

      const images = this.toUploadedImages(req.files);
      const court = await this.createCourtUseCase.execute(
        requesterUserId,
        req.body,
        images,
      );
      res.status(201).json({ success: true, data: court });
    } catch (error) {
      next(error);
    }
  }

  async getMine(
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const requesterUserId = req.user?.uid;
      if (!requesterUserId) {
        res.status(401).json({ success: false, message: "User not authenticated" });
        return;
      }

      const courts = await this.getMyCourtsUseCase.execute(requesterUserId);
      res.status(200).json({ success: true, data: courts });
    } catch (error) {
      next(error);
    }
  }

  async getRecent(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const rawLimit = Number(req.query["limit"]);
      const limit = Number.isFinite(rawLimit) ? rawLimit : 15;
      const courts = await this.getRecentCourtsUseCase.execute(limit);
      res.status(200).json({ success: true, data: courts });
    } catch (error) {
      next(error);
    }
  }

  async discover(
    req: AuthenticatedRequest & Request<unknown, unknown, unknown, DiscoverCourtsQuery>,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const requesterUserId = req.user?.uid;
      if (!requesterUserId) {
        res.status(401).json({ success: false, message: "User not authenticated" });
        return;
      }

      const result = await this.getDiscoverCourtsUseCase.execute({
        requesterUserId,
        limit: req.query.limit,
        radiusKm: req.query.radiusKm,
        sort: req.query.sort,
      });
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async getById(
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const requesterUserId = req.user?.uid;
      if (!requesterUserId) {
        res.status(401).json({ success: false, message: "User not authenticated" });
        return;
      }

      const courtId = String(req.params.id);
      const court = await this.getCourtByIdUseCase.execute(requesterUserId, courtId);
      res.status(200).json({ success: true, data: court });
    } catch (error) {
      next(error);
    }
  }

  async update(
    req: AuthenticatedRequest & Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const requesterUserId = req.user?.uid;
      if (!requesterUserId) {
        res.status(401).json({ success: false, message: "User not authenticated" });
        return;
      }

      const payload = {
        id: String(req.params.id),
        ...(req.body as UpdateCourtInput),
      };
      const images = this.toUploadedImages(req.files);
      const court = await this.updateCourtUseCase.execute(
        requesterUserId,
        payload,
        images,
      );
      res.status(200).json({ success: true, data: court });
    } catch (error) {
      next(error);
    }
  }

  private toUploadedImages(files: unknown): UploadedCourtImageDTO[] {
    if (!Array.isArray(files)) {
      return [];
    }

    return files.map((file) => {
      const typed = file as Express.Multer.File;
      return {
        fileBuffer: typed.buffer,
        mimeType: typed.mimetype,
        originalName: typed.originalname,
        fileSize: typed.size,
      };
    });
  }
}
