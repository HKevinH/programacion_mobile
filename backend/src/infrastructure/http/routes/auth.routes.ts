import { Router } from 'express';
import { container } from 'tsyringe';
import { UserController } from '../../../interfaces/http/UserController';
import { validateBody } from '../middleware/validationMiddleware';
import { loginWithGoogleSchema, refreshTokenSchema } from '@application/schemas/user.schema';

/**
 * Factory function for auth routes (Google Sign-In).
 */
export function createAuthRoutes(): Router {
    const router = Router();
    const userController = container.resolve(UserController);

    /**
     * POST /auth/google
     * Autenticación con Google Sign-In
     * Body: { idToken: string }
     */
    router.post('/auth/google',
        validateBody(loginWithGoogleSchema),
        (req, res, next) => userController.loginWithGoogle(req, res, next)
    );

    /**
     * POST /auth/refresh
     * Refresca el token de acceso
     */
    router.post('/auth/refresh',
        validateBody(refreshTokenSchema),
        (req, res, next) => userController.refreshToken(req, res, next)
    );

    return router;
}
