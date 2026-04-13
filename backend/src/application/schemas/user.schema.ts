import { z } from 'zod';
import { UserRole } from '../../domain/entities/User';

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
    role: z.enum([UserRole.ATHLETE, UserRole.COURT_LANDLORD], {
        message: 'El rol debe ser athlete o court_landlord',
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
 * Schema para login con Google (Google Sign-In).
 */
export const loginWithGoogleSchema = z.object({
    idToken: z
        .string({ message: 'El token de Google es requerido' })
        .min(1, 'El token de Google no puede estar vacío'),
});

export type LoginWithGoogleInput = z.infer<typeof loginWithGoogleSchema>;

/**
 * Schema para refrescar un access token usando refresh token.
 */
export const refreshTokenSchema = z.object({
    refreshToken: z
        .string({ message: 'El refresh token es requerido' })
        .min(1, 'El refresh token no puede estar vacío'),
});

export type RefreshTokenInput = z.infer<typeof refreshTokenSchema>;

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

const athleteBaseLocationSchema = z.object({
    latitude: z
        .number({ message: 'La latitud es requerida' })
        .min(-90, 'La latitud debe estar entre -90 y 90')
        .max(90, 'La latitud debe estar entre -90 y 90'),
    longitude: z
        .number({ message: 'La longitud es requerida' })
        .min(-180, 'La longitud debe estar entre -180 y 180')
        .max(180, 'La longitud debe estar entre -180 y 180'),
    city: z
        .string()
        .max(120, 'La ciudad no puede exceder 120 caracteres')
        .optional(),
    address: z
        .string()
        .max(200, 'La direccion no puede exceder 200 caracteres')
        .optional(),
});

export const updateAthletePreferencesSchema = z.object({
    favoriteSportIds: z
        .array(
            z
                .string({ message: 'El ID del deporte es requerido' })
                .min(1, 'El ID del deporte no puede estar vacio')
                .transform((val) => val.trim()),
        )
        .max(20, 'No puedes seleccionar mas de 20 deportes')
        .default([]),
    baseLocation: athleteBaseLocationSchema.nullable().optional(),
    preferredRadiusKm: z.coerce
        .number({ message: 'El radio preferido es requerido' })
        .int('El radio preferido debe ser entero')
        .min(1, 'El radio preferido minimo es 1 km')
        .max(100, 'El radio preferido maximo es 100 km')
        .optional(),
});

export type UpdateAthletePreferencesInput = z.infer<typeof updateAthletePreferencesSchema>;
