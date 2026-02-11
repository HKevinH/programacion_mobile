import { Request, Response, NextFunction } from 'express';
import { FirebaseInitializer } from '../../config/firebase';

/**
 * Express middleware for verificar el token de Firebase
 * @description Verifica el token de Firebase y lo almacena en el request
 */
export interface AuthenticatedRequest extends Request {
    user?: {
        uid: string;
        email?: string;
        name?: string;
        picture?: string;
        emailVerified?: boolean;
    };
}

export function firebaseAuthMiddleware() {
    return async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            res.status(401).json({
                error: 'UNAUTHORIZED',
                message: 'Missing or invalid Authorization header. Expected: Bearer <token>',
            });
            return;
        }

        const token = authHeader.split('Bearer ')[1];

        try {
            const auth = FirebaseInitializer.getAuth();
            const decodedToken = await auth.verifyIdToken(token);

            req.user = {
                uid: decodedToken.uid,
                email: decodedToken.email,
                name: decodedToken.name,
                picture: decodedToken.picture,
                emailVerified: decodedToken.email_verified,
            };

            next();
        } catch (error) {
            const message = error instanceof Error ? error.message : 'Token verification failed';
            res.status(401).json({
                error: 'INVALID_TOKEN',
                message: `Firebase token verification failed: ${message}`,
            });
        }
    };
}
