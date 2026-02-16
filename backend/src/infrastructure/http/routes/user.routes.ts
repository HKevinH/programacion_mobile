import { Router } from 'express';
import { container } from 'tsyringe';
import { UserController } from '../../../interfaces/http/UserController';
import { firebaseAuthMiddleware } from '../middleware/authMiddleware';
import { validateBody, validateParams, validateQuery } from '../middleware/validationMiddleware';
import {
    createUserSchema,
    loginUserSchema,
    connectUserSchema,
    userIdParamSchema,
    searchUsersQuerySchema
} from '@application/schemas/user.schema';

/**
 * Factory function for user routes.
 * @description Crea las rutas de usuario con validación de esquemas Zod.
 * La validación se ejecuta antes de llegar al controlador.
 * Si falla, el middleware global de errores maneja la respuesta.
 * 
 * @returns {Router} Router con las rutas de usuario
 * @example
 * ```typescript
 * const router = createUserRoutes();
 * ```
 */
export function createUserRoutes(): Router {
    const router = Router();
    const userController = container.resolve(UserController);

    router.get('/users/online/list', (req, res, next) => userController.getOnlineUsers(req, res, next));

    router.get('/users/search',
        firebaseAuthMiddleware(),
        validateQuery(searchUsersQuerySchema),
        (req, res, next) => userController.search(req, res, next)
    );

    router.post('/users/connect',
        validateBody(connectUserSchema),
        (req, res, next) => userController.connect(req, res, next)
    );

    router.post('/users/:id/disconnect',
        validateParams(userIdParamSchema),
        (req, res, next) => userController.disconnect(req, res, next)
    );

    router.get('/users/:id',
        validateParams(userIdParamSchema),
        (req, res, next) => userController.getById(req, res, next)
    );

    router.post('/users/register',
        validateBody(createUserSchema),
        (req, res, next) => userController.create(req, res, next)
    );

    router.post('/auth/login',
        validateBody(loginUserSchema),
        (req, res, next) => userController.login(req, res, next)
    );

    router.post('/auth/logout',
        firebaseAuthMiddleware(),
        (req, res, next) => userController.logout(req, res, next)
    );

    return router;
}
