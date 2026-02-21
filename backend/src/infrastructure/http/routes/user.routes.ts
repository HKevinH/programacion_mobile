import { NextFunction, Request, Response, Router } from 'express';
import { container } from 'tsyringe';
import { UserController } from '../../../interfaces/http/UserController';
import { firebaseAuthMiddleware } from '../middleware/authMiddleware';
import { validateBody, validateParams, validateQuery } from '../middleware/validationMiddleware';
import {
    createUserSchema,
    loginUserSchema,
    connectUserSchema,
    userIdParamSchema,
    searchUsersQuerySchema,
    updateAthletePreferencesSchema,
} from '@application/schemas/user.schema';
import multer from 'multer';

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
    const upload = multer({
        storage: multer.memoryStorage(),
        limits: {
            fileSize: 5 * 1024 * 1024,
        },
        fileFilter: (_req, file, cb) => {
            const allowedMimeTypes = new Set(['image/jpeg', 'image/png', 'image/webp']);
            if (!allowedMimeTypes.has(file.mimetype)) {
                cb(new Error('Only JPG, PNG and WEBP images are allowed'));
                return;
            }
            cb(null, true);
        },
    });
    const profileImageUploadMiddleware = (req: Request, res: Response, next: NextFunction) => {
        upload.single('image')(req, res, (error: unknown) => {
            if (!error) {
                next();
                return;
            }

            if (error instanceof multer.MulterError) {
                const message = error.code === 'LIMIT_FILE_SIZE'
                    ? 'Image exceeds the maximum allowed size (5MB)'
                    : error.message;
                res.status(400).json({
                    success: false,
                    error: 'VALIDATION_ERROR',
                    message,
                });
                return;
            }

            const message = error instanceof Error ? error.message : 'Invalid file upload';
            res.status(400).json({
                success: false,
                error: 'VALIDATION_ERROR',
                message,
            });
        });
    };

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

    router.get('/auth/me',
        firebaseAuthMiddleware(),
        (req, res, next) => userController.me(req, res, next)
    );

    router.patch('/users/profile-image',
        firebaseAuthMiddleware(),
        profileImageUploadMiddleware,
        (req, res, next) => userController.updateProfileImage(req, res, next)
    );

    router.patch('/users/me/athlete-preferences',
        firebaseAuthMiddleware(),
        validateBody(updateAthletePreferencesSchema),
        (req, res, next) => userController.updateAthletePreferences(req, res, next)
    );

    return router;
}
