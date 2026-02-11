import { Router } from 'express';
import { container } from 'tsyringe';
import { UserController } from '../../../interfaces/http/UserController';
import { firebaseAuthMiddleware } from '../middleware/authMiddleware';

/**
 * Factory function for user routes.
 * @description Crea las rutas de usuario
 * @returns {Router} Router con las rutas de usuario
 * @example
 * ```typescript
 * const router = createUserRoutes();
 * ```
 * @param {container} container - Container de inyeccion de dependencias
 * @param {UserController} userController - Controlador de usuario
 */
export function createUserRoutes(): Router {
    const router = Router();
    const userController = container.resolve(UserController);

    router.get('/users/online/list', (req, res, next) => userController.getOnlineUsers(req, res, next));
    router.post('/users/connect', (req, res, next) => userController.connect(req, res, next));
    router.post('/users/:id/disconnect', (req, res, next) => userController.disconnect(req, res, next));
    router.get('/users/:id', (req, res, next) => userController.getById(req, res, next));
    router.post('/users/register', (req, res, next) => userController.create(req, res, next));
    router.post('/auth/login', (req, res, next) => userController.login(req, res, next));
    router.post('/auth/logout', firebaseAuthMiddleware(), (req, res, next) => userController.logout(req, res, next));

    return router;
}
