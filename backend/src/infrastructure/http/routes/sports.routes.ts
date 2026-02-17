import { Router } from "express";
import { container } from "tsyringe";
import { SportsController } from "../../../interfaces/http/SportsController";
import { createSportSchema } from "../../../application/schemas/sports.schema";
import { firebaseAuthMiddleware } from "../middleware/authMiddleware";
import { validateBody } from "../middleware/validationMiddleware";


/**
 * Factory function for sports routes.
 * @description Crea las rutas de deportes
 * @returns {Router} Router con las rutas de deportes
 * @example
 * ```typescript
 * const router = createSportsRoutes();
 * ```
 * @param {container} container - Container de inyeccion de dependencias
 * @param {SportsController} sportsController - Controlador de deportes
 */


export function createSportsRoutes(): Router {
    const router = Router();
    const sportsController = container.resolve(SportsController);

    router.get('/sports/icons', (req, res, next) => sportsController.getIconCatalog(req, res, next));
    router.get('/sports', (req, res, next) => sportsController.getAll(req, res, next));
    router.post('/sports/create', firebaseAuthMiddleware(), validateBody(createSportSchema), (req, res, next) => sportsController.create(req, res, next));
    router.get('/sports/:id', firebaseAuthMiddleware(), (req, res, next) => sportsController.getById(req, res, next));
    router.delete('/sports/delete/:id', firebaseAuthMiddleware(), (req, res, next) => sportsController.delete(req, res, next));
    router.put('/sports/update/:id', firebaseAuthMiddleware(), (req, res, next) => sportsController.update(req, res, next));
    return router;
}
