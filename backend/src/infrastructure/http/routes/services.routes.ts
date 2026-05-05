import { Router } from "express";
import { container } from "tsyringe";
import { CourtServiceController } from "../../../interfaces/http/CourtServiceController";
import { createCourtServiceSchema, updateCourtServiceSchema } from "../../../application/schemas/court-service.schema";
import { firebaseAuthMiddleware } from "../middleware/authMiddleware";
import { validateBody } from "../middleware/validationMiddleware";

export function createServicesRoutes(): Router {
    const router = Router();
    const serviceController = container.resolve(CourtServiceController);

    router.get('/services', (req, res, next) => serviceController.getAll(req, res, next));
    router.post('/services/create', firebaseAuthMiddleware(), validateBody(createCourtServiceSchema), (req, res, next) => serviceController.create(req, res, next));
    router.get('/services/:id', firebaseAuthMiddleware(), (req, res, next) => serviceController.getById(req, res, next));
    router.delete('/services/delete/:id', firebaseAuthMiddleware(), (req, res, next) => serviceController.delete(req, res, next));
    router.put('/services/update/:id', firebaseAuthMiddleware(), validateBody(updateCourtServiceSchema), (req, res, next) => serviceController.update(req, res, next));
    return router;
}
