import { z } from 'zod';

export const createUserSchema = z.object({
    firstName: z
        .string({ message: 'El nombre es requerido' })
        .min(2, 'El nombre debe tener al menos 2 caracteres.')
        .transform((val) => val.trim()),

    lastName: z
        .string({ message: 'El apellido es requerido' })
        .min(2, 'El apellido debe tener al menos 2 caracteres.')
        .transform((val) => val.trim()),

    email: z
        .string({ message: 'El email es requerido' })
        .email('Formato de email inválido'),

    password: z
        .string({ message: 'La contraseña es requerida' })
        .min(6, 'La contraseña debe tener al menos 6 caracteres.'),

    birthDate: z
        .string({ message: 'La fecha de nacimiento es requerida' })
        .refine((val) => !isNaN(Date.parse(val)), {
            message: 'Formato inválido (YYYY-MM-DD)',
        }),
});

/**
 * Tipo inferido del schema de creación de usuario.
 */
export type CreateUserInput = z.infer<typeof createUserSchema>;


export const loginUserSchema = z.object({
    email: z
        .string({ message: 'El email es requerido' })
        .email('Formato de email inválido'),

    password: z
        .string({ message: 'La contraseña es requerida' })
        .min(1, 'La contraseña no puede estar vacía'),
});

export type LoginUserInput = z.infer<typeof loginUserSchema>;

/**
 * Schema para conectar un usuario (WebSocket).
 */
export const connectUserSchema = z.object({
    email: z
        .string({ message: 'El email es requerido' })
        .email('Formato de email inválido'),

    socketId: z
        .string()
        .optional(),
});

export type ConnectUserInput = z.infer<typeof connectUserSchema>;

/**
 * Schema para validar ID de usuario en params.
 */
export const userIdParamSchema = z.object({
    id: z
        .string({ message: 'El ID del usuario es requerido' })
        .min(1, 'El ID del usuario no puede estar vacío'),
});

export type UserIdParam = z.infer<typeof userIdParamSchema>;

/**
 * Schema para búsqueda de usuarios.
 */
export const searchUsersQuerySchema = z.object({
    q: z
        .string({ message: 'El término de búsqueda es requerido' })
        .min(2, 'El término de búsqueda debe tener al menos 2 caracteres')
        .max(50, 'El término de búsqueda no puede exceder 50 caracteres')
        .transform((val) => val.trim()),
});

export type SearchUsersQuery = z.infer<typeof searchUsersQuerySchema>;
