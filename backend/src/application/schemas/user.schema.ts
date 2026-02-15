import { z } from 'zod';

/**
 * Schema para crear un nuevo usuario.
 * Incluye todas las validaciones que estaban en el controlador.
 */
export const createUserSchema = z.object({
    firstName: z
        .string({ error: 'First name is required' })
        .min(2, 'First name must be at least 2 characters long')
        .transform((val) => val.trim()),
    lastName: z
        .string({ error: 'Last name is required' })
        .min(2, 'Last name must be at least 2 characters long')
        .transform((val) => val.trim()),
    email: z
        .string({ error: 'Email is required' })
        .email('Invalid email format'),
    password: z
        .string({ error: 'Password is required' })
        .min(6, 'Password must be at least 6 characters long'),
    birthDate: z
        .string({ error: 'Birth date is required' })
        .refine((val) => !isNaN(Date.parse(val)), {
            message: 'Invalid birth date format. Use ISO format (YYYY-MM-DD)',
        })
        .transform((val) => val), // Se mantiene como string, el use case lo convierte
});

/**
 * Tipo inferido del schema de creación de usuario.
 */
export type CreateUserInput = z.infer<typeof createUserSchema>;

/**
 * Schema para login de usuario.
 */
export const loginUserSchema = z.object({
    email: z
        .string({ error: 'Email is required' })
        .email('Invalid email format'),
    password: z
        .string({ error: 'Password is required' })
        .min(1, 'Password is required'),
});

export type LoginUserInput = z.infer<typeof loginUserSchema>;

/**
 * Schema para conectar un usuario (WebSocket).
 */
export const connectUserSchema = z.object({
    email: z
        .string({ error: 'Email is required' })
        .email('Invalid email format'),
    socketId: z.string().optional(),
});

export type ConnectUserInput = z.infer<typeof connectUserSchema>;

/**
 * Schema para validar ID de usuario en params.
 */
export const userIdParamSchema = z.object({
    id: z
        .string({ error: 'User ID is required' })
        .min(1, 'User ID cannot be empty'),
});

export type UserIdParam = z.infer<typeof userIdParamSchema>;
