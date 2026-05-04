import { Router } from "express";
import { container } from "tsyringe";
import { CourtController } from "interfaces/http/CourtController";
import {
  courtMetricsQuerySchema,
  courtIdParamSchema,
  createCourtReservationSchema,
  createCourtReviewSchema,
  createCourtSchema,
  discoverCourtsQuerySchema,
  getCourtReviewsQuerySchema,
  getMyCourtReservationsQuerySchema,
  getCourtAvailabilityQuerySchema,
  recommendationChatSchema,
  updateCourtAvailabilitySchema,
  updateCourtSchema,
} from "application/schemas/court.schema";
import { firebaseAuthMiddleware } from "../middleware/authMiddleware";
import { validateBody, validateParams, validateQuery } from "../middleware/validationMiddleware";
import multer from "multer";
import { NextFunction, Request, Response } from "express";

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 5,
  },
  fileFilter: (_req, file, cb) => {
    const allowedMimeTypes = new Set(["image/jpeg", "image/png", "image/webp"]);
    if (!allowedMimeTypes.has(file.mimetype)) {
      cb(new Error("Only JPG, PNG and WEBP images are allowed"));
      return;
    }
    cb(null, true);
  },
});

function parseCourtBody(req: Request, _res: Response, next: NextFunction): void {
  if (!req.body || typeof req.body !== "object") {
    next();
    return;
  }

  try {
    if (typeof req.body.location === "string") {
      req.body.location = JSON.parse(req.body.location);
    }
    if (
      req.body.location &&
      typeof req.body.location === "object" &&
      "latitude" in req.body.location &&
      "longitude" in req.body.location
    ) {
      req.body.location = {
        latitude: Number((req.body.location as { latitude: unknown }).latitude),
        longitude: Number((req.body.location as { longitude: unknown }).longitude),
      };
    }

    if (typeof req.body.sportIds === "string") {
      try {
        const parsed = JSON.parse(req.body.sportIds);
        req.body.sportIds = Array.isArray(parsed) ? parsed : [];
      } catch {
        req.body.sportIds = req.body.sportIds
          .split(",")
          .map((value: string) => value.trim())
          .filter((value: string) => value.length > 0);
      }
    }

    if (typeof req.body.serviceIds === "string") {
      try {
        const parsed = JSON.parse(req.body.serviceIds);
        req.body.serviceIds = Array.isArray(parsed) ? parsed : [];
      } catch {
        req.body.serviceIds = req.body.serviceIds
          .split(",")
          .map((value: string) => value.trim())
          .filter((value: string) => value.length > 0);
      }
    }

    if (typeof req.body.rentalPrice === "string") {
      req.body.rentalPrice = Number(req.body.rentalPrice);
    }

    if (typeof req.body.allowsOnlinePayment === "string") {
      req.body.allowsOnlinePayment = req.body.allowsOnlinePayment === "true";
    }

    if (typeof req.body.isActive === "string") {
      req.body.isActive = req.body.isActive === "true";
    }
    next();
  } catch {
    next(new Error("Invalid multipart payload for court"));
  }
}

function courtImagesUploadMiddleware(req: Request, res: Response, next: NextFunction): void {
  upload.array("images", 5)(req, res, (error: unknown) => {
    if (!error) {
      next();
      return;
    }

    if (error instanceof multer.MulterError) {
      const message =
        error.code === "LIMIT_FILE_SIZE"
          ? "Each image exceeds the maximum allowed size (5MB)"
          : error.code === "LIMIT_FILE_COUNT"
            ? "Maximum number of images is 5"
            : error.message;
      res.status(400).json({
        success: false,
        error: "VALIDATION_ERROR",
        message,
      });
      return;
    }

    const message = error instanceof Error ? error.message : "Invalid file upload";
    res.status(400).json({
      success: false,
      error: "VALIDATION_ERROR",
      message,
    });
  });
}

export function createCourtRoutes(): Router {
  const router = Router();
  const courtController = container.resolve(CourtController);

  router.post(
    "/courts/create",
    firebaseAuthMiddleware(),
    courtImagesUploadMiddleware,
    parseCourtBody,
    validateBody(createCourtSchema),
    (req, res, next) => courtController.create(req, res, next),
  );

  router.get("/courts/recent", (req, res, next) =>
    courtController.getRecent(req, res, next),
  );

  router.get(
    "/courts/discover",
    firebaseAuthMiddleware(),
    validateQuery(discoverCourtsQuerySchema),
    (req, res, next) => courtController.discover(req, res, next),
  );

  router.post(
    "/courts/recommendations/chat",
    firebaseAuthMiddleware(),
    validateBody(recommendationChatSchema),
    (req, res, next) => courtController.recommendationsChat(req as never, res, next),
  );

  router.get("/courts/me", firebaseAuthMiddleware(), (req, res, next) =>
    courtController.getMine(req, res, next),
  );
  router.get("/courts/landlord/reservations", firebaseAuthMiddleware(), (req, res, next) =>
    courtController.getLandlordReservations(req, res, next),
  );

  router.get(
    "/courts/:id/reviews",
    firebaseAuthMiddleware(),
    validateParams(courtIdParamSchema),
    validateQuery(getCourtReviewsQuerySchema),
    (req, res, next) => courtController.getReviews(req as never, res, next),
  );

  router.get(
    "/courts/:id",
    firebaseAuthMiddleware(),
    validateParams(courtIdParamSchema),
    (req, res, next) => courtController.getById(req, res, next),
  );

  router.put(
    "/courts/update/:id",
    firebaseAuthMiddleware(),
    courtImagesUploadMiddleware,
    parseCourtBody,
    validateParams(courtIdParamSchema),
    validateBody(updateCourtSchema),
    (req, res, next) => courtController.update(req, res, next),
  );

  router.put(
    "/courts/:id/availability",
    firebaseAuthMiddleware(),
    validateParams(courtIdParamSchema),
    validateBody(updateCourtAvailabilitySchema),
    (req, res, next) => courtController.updateAvailability(req as never, res, next),
  );

  router.get(
    "/courts/:id/availability",
    firebaseAuthMiddleware(),
    validateParams(courtIdParamSchema),
    validateQuery(getCourtAvailabilityQuerySchema),
    (req, res, next) => courtController.getAvailability(req as never, res, next),
  );

  router.get(
    "/courts/:id/availability-config",
    firebaseAuthMiddleware(),
    validateParams(courtIdParamSchema),
    (req, res, next) => courtController.getAvailabilityConfig(req, res, next),
  );

  router.post(
    "/courts/:id/reservations",
    firebaseAuthMiddleware(),
    validateParams(courtIdParamSchema),
    validateBody(createCourtReservationSchema),
    (req, res, next) => courtController.createReservation(req as never, res, next),
  );

  router.post(
    "/reservations/:reservationId/review",
    firebaseAuthMiddleware(),
    validateBody(createCourtReviewSchema),
    (req, res, next) => courtController.createReview(req as never, res, next),
  );

  router.post(
    "/reservations/:reservationId/cancel",
    firebaseAuthMiddleware(),
    (req, res, next) => courtController.cancelReservation(req as never, res, next),
  );

  router.post(
    "/reservations/:reservationId/accept",
    firebaseAuthMiddleware(),
    (req, res, next) => courtController.acceptReservation(req as never, res, next),
  );

  router.post(
    "/reservations/:reservationId/reject",
    firebaseAuthMiddleware(),
    (req, res, next) => courtController.rejectReservation(req as never, res, next),
  );

  router.get(
    "/reservations/me",
    firebaseAuthMiddleware(),
    validateQuery(getMyCourtReservationsQuerySchema),
    (req, res, next) => courtController.getMyReservations(req as never, res, next),
  );

  router.get(
    "/courts/:id/metrics",
    firebaseAuthMiddleware(),
    validateParams(courtIdParamSchema),
    validateQuery(courtMetricsQuerySchema),
    (req, res, next) => courtController.getMetrics(req as never, res, next),
  );

  return router;
}
