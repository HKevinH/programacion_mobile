import {
  CreateCourtReviewInput,
  CreateCourtReservationInput,
  CreateCourtInput,
  CourtMetricsQuery,
  RecommendationChatInput,
  GetMyCourtReservationsQuery,
  DiscoverCourtsQuery,
  GetCourtAvailabilityQuery,
  UpdateCourtAvailabilityInput,
  UpdateCourtInput,
  GetCourtReviewsQuery,
} from "application/schemas/court.schema";
import { AskCourtRecommendationsUseCase } from "application/use-cases/courts/AskCourtRecommendationsUseCase";
import { CreateCourtReviewUseCase } from "application/use-cases/courts/CreateCourtReviewUseCase";
import { GetCourtReviewsUseCase } from "application/use-cases/courts/GetCourtReviewsUseCase";
import { AcceptCourtReservationUseCase } from "application/use-cases/courts/AcceptCourtReservationUseCase";
import { RejectCourtReservationUseCase } from "application/use-cases/courts/RejectCourtReservationUseCase";
import { CancelCourtReservationUseCase } from "application/use-cases/courts/CancelCourtReservationUseCase";
import { CreateCourtReservationUseCase } from "application/use-cases/courts/CreateCourtReservationUseCase";
import { GetCourtAvailabilityUseCase } from "application/use-cases/courts/GetCourtAvailabilityUseCase";
import { CreateCourtUseCase } from "application/use-cases/courts/CreateCourtUseCase";
import { GetDiscoverCourtsUseCase } from "application/use-cases/courts/GetDiscoverCourtsUseCase";
import { GetCourtByIdUseCase } from "application/use-cases/courts/GetCourtByIdUseCase";
import { GetMyCourtsUseCase } from "application/use-cases/courts/GetMyCourtsUseCase";
import { GetRecentCourtsUseCase } from "application/use-cases/courts/GetRecentCourtsUseCase";
import { GetCourtUsageMetricsUseCase } from "application/use-cases/courts/GetCourtUsageMetricsUseCase";
import { GetMyCourtReservationsUseCase } from "application/use-cases/courts/GetMyCourtReservationsUseCase";
import { UpdateCourtAvailabilityUseCase } from "application/use-cases/courts/UpdateCourtAvailabilityUseCase";
import { GetCourtAvailabilityConfigUseCase } from "application/use-cases/courts/GetCourtAvailabilityConfigUseCase";
import { UpdateGroupUseCase } from "application/use-cases/groups/UpdateGroupUseCase"; // This line seems unrelated but keeping imports clean
import { UpdateCourtUseCase } from "application/use-cases/courts/UpdateCourtUseCase";
import { GetLandlordReservationsUseCase } from "application/use-cases/courts/GetLandlordReservationsUseCase";
import { NextFunction, Request, Response } from "express";
import { AuthenticatedRequest } from "infrastructure/http/middleware/authMiddleware";
import { inject, injectable } from "tsyringe";
import { UploadedCourtImageDTO } from "application/dto/CourtDTO";
import { UserNotAuthorized } from "domain/errors/DomainErrors";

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
    @inject(UpdateCourtAvailabilityUseCase)
    private readonly updateCourtAvailabilityUseCase: UpdateCourtAvailabilityUseCase,
    @inject(GetCourtAvailabilityUseCase)
    private readonly getCourtAvailabilityUseCase: GetCourtAvailabilityUseCase,
    @inject(CreateCourtReservationUseCase)
    private readonly createCourtReservationUseCase: CreateCourtReservationUseCase,
    @inject(CreateCourtReviewUseCase)
    private readonly createCourtReviewUseCase: CreateCourtReviewUseCase,
    @inject(GetCourtReviewsUseCase)
    private readonly getCourtReviewsUseCase: GetCourtReviewsUseCase,
    @inject(CancelCourtReservationUseCase)
    private readonly cancelCourtReservationUseCase: CancelCourtReservationUseCase,
    @inject(AcceptCourtReservationUseCase)
    private readonly acceptCourtReservationUseCase: AcceptCourtReservationUseCase,
    @inject(RejectCourtReservationUseCase)
    private readonly rejectCourtReservationUseCase: RejectCourtReservationUseCase,
    @inject(GetCourtUsageMetricsUseCase)
    private readonly getCourtUsageMetricsUseCase: GetCourtUsageMetricsUseCase,
    @inject(GetMyCourtReservationsUseCase)
    private readonly getMyCourtReservationsUseCase: GetMyCourtReservationsUseCase,
    @inject(AskCourtRecommendationsUseCase)
    private readonly askCourtRecommendationsUseCase: AskCourtRecommendationsUseCase,
    @inject(GetCourtAvailabilityConfigUseCase)
    private readonly getCourtAvailabilityConfigUseCase: GetCourtAvailabilityConfigUseCase,
    @inject(GetLandlordReservationsUseCase)
    private readonly getLandlordReservationsUseCase: GetLandlordReservationsUseCase,
  ) { }

  async create(
    req: AuthenticatedRequest & Request<unknown, unknown, CreateCourtInput>,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const requesterUserId = req?.user?.uid;

      if (!requesterUserId) {
        throw new UserNotAuthorized("User not authenticated");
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
      const requesterUserId = req?.user?.uid;
      if (!requesterUserId) {
        throw new UserNotAuthorized("User not authenticated");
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
      const requesterUserId = req?.user?.uid;
      if (!requesterUserId) {
        throw new UserNotAuthorized("User not authenticated");
      }

      const result = await this.getDiscoverCourtsUseCase.execute({
        requesterUserId,
        limit: req.query.limit,
        radiusKm: req.query.radiusKm,
        sort: req.query.sort,
        useAI: false,
        sportId: req.query.sportId,
        maxPrice: req.query.maxPrice,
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
      const requesterUserId = req?.user?.uid;

      if (!requesterUserId) {
        throw new UserNotAuthorized("User not authenticated");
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
      const requesterUserId = req?.user?.uid;
      if (!requesterUserId) {
        throw new UserNotAuthorized("User not authenticated");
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

  async updateAvailability(
    req: AuthenticatedRequest & Request<{ id: string }, unknown, UpdateCourtAvailabilityInput>,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const requesterUserId = req?.user?.uid;
      if (!requesterUserId) {
        throw new UserNotAuthorized("User not authenticated");
      }

      const result = await this.updateCourtAvailabilityUseCase.execute(
        requesterUserId,
        String(req.params.id),
        req.body,
      );
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async getAvailability(
    req: AuthenticatedRequest &
      Request<{ id: string }, unknown, unknown, GetCourtAvailabilityQuery>,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const requesterUserId = req?.user?.uid;
      if (!requesterUserId) {
        throw new UserNotAuthorized("User not authenticated");
      }
      const result = await this.getCourtAvailabilityUseCase.execute(
        requesterUserId,
        String(req.params.id),
        String(req.query.date),
      );
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async getAvailabilityConfig(
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const requesterUserId = req?.user?.uid;
      if (!requesterUserId) {
        throw new UserNotAuthorized("User not authenticated");
      }
      const courtId = String(req.params.id);
      const result = await this.getCourtAvailabilityConfigUseCase.execute(
        requesterUserId,
        courtId,
      );
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async createReservation(
    req: AuthenticatedRequest &
      Request<{ id: string }, unknown, CreateCourtReservationInput>,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const requesterUserId = req?.user?.uid;
      if (!requesterUserId) {
        throw new UserNotAuthorized("User not authenticated");
      }
      const result = await this.createCourtReservationUseCase.execute(requesterUserId, {
        courtId: String(req.params.id),
        startAt: req.body.startAt,
        endAt: req.body.endAt,
      });
      res.status(201).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async createReview(
    req: AuthenticatedRequest &
      Request<{ reservationId: string }, unknown, CreateCourtReviewInput>,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const requesterUserId = req?.user?.uid;
      if (!requesterUserId) {
        throw new UserNotAuthorized("User not authenticated");
      }

      const result = await this.createCourtReviewUseCase.execute({
        requesterUserId,
        reservationId: String(req.params.reservationId),
        rating: req.body.rating,
        comment: req.body.comment,
      });
      res.status(201).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async getReviews(
    req: AuthenticatedRequest & Request<{ id: string }, unknown, unknown, GetCourtReviewsQuery>,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const requesterUserId = req?.user?.uid;
      if (!requesterUserId) {
        throw new UserNotAuthorized("User not authenticated");
      }

      const limit = req.query.limit ? Number(req.query.limit) : 20;
      const result = await this.getCourtReviewsUseCase.execute(
        String(req.params.id),
        limit
      );
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async cancelReservation(
    req: AuthenticatedRequest & Request<{ reservationId: string }>,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const requesterUserId = req?.user?.uid;
      if (!requesterUserId) {
        throw new UserNotAuthorized("User not authenticated");
      }
      const result = await this.cancelCourtReservationUseCase.execute(
        requesterUserId,
        String(req.params.reservationId),
      );
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async acceptReservation(
    req: AuthenticatedRequest & Request<{ reservationId: string }>,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const requesterUserId = req?.user?.uid;
      if (!requesterUserId) {
        throw new UserNotAuthorized("User not authenticated");
      }
      const result = await this.acceptCourtReservationUseCase.execute(
        requesterUserId,
        String(req.params.reservationId),
      );
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async rejectReservation(
    req: AuthenticatedRequest & Request<{ reservationId: string }>,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const requesterUserId = req?.user?.uid;
      if (!requesterUserId) {
        throw new UserNotAuthorized("User not authenticated");
      }
      const result = await this.rejectCourtReservationUseCase.execute(
        requesterUserId,
        String(req.params.reservationId),
      );
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async getMetrics(
    req: AuthenticatedRequest & Request<{ id: string }, unknown, unknown, CourtMetricsQuery>,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const requesterUserId = req?.user?.uid;
      if (!requesterUserId) {
        throw new UserNotAuthorized("User not authenticated");
      }
      const result = await this.getCourtUsageMetricsUseCase.execute(requesterUserId, {
        courtId: String(req.params.id),
        from: String(req.query.from),
        to: String(req.query.to),
        groupBy: req.query.groupBy,
      });
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async getMyReservations(
    req: AuthenticatedRequest & Request<unknown, unknown, unknown, GetMyCourtReservationsQuery>,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const requesterUserId = req?.user?.uid;
      if (!requesterUserId) {
        res.status(401).json({ success: false, message: "User not authenticated" });
        return;
      }

      const result = await this.getMyCourtReservationsUseCase.execute({
        requesterUserId,
        courtId: req.query.courtId,
      });
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async getLandlordReservations(
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const requesterUserId = req?.user?.uid;
      if (!requesterUserId) {
        res.status(401).json({ success: false, message: "User not authenticated" });
        return;
      }

      const result = await this.getLandlordReservationsUseCase.execute({
        requesterUserId,
      });
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async recommendationsChat(
    req: AuthenticatedRequest & Request<unknown, unknown, RecommendationChatInput>,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const requesterUserId = req?.user?.uid;
      if (!requesterUserId) {
        throw new UserNotAuthorized("User not authenticated");
      }

      const result = await this.askCourtRecommendationsUseCase.execute({
        requesterUserId,
        prompt: req.body.prompt,
        limit: req.body.limit,
        radiusKm: req.body.radiusKm,
      });
      res.status(200).json({ success: true, data: result });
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
