import { Request, Response, NextFunction } from 'express';
import { ZodSchema, ZodError } from 'zod';
import { ValidationError, ValidationErrorDetail } from '../../../domain/errors/DomainErrors';

/**
 * Configuración para el middleware de validación.
 * Permite especificar qué parte del request validar.
 */
export interface ValidationConfig<TBody = unknown, TParams = unknown, TQuery = unknown> {
    body?: ZodSchema<TBody>;
    params?: ZodSchema<TParams>;
    query?: ZodSchema<TQuery>;
}

/**
 * Transforma errores de Zod a nuestro formato de ValidationErrorDetail.
 */
function formatZodErrors(error: ZodError): ValidationErrorDetail[] {
    return error.issues.map((issue) => ({
        field: issue.path.join('.'),
        message: issue.message,
        code: issue.code,
    }));
}

/**
 * Middleware factory que valida request body, params y/o query contra schemas Zod.
 * Si la validación falla, lanza un ValidationError que será capturado por el error handler global.
 * 
 * @example
 * ```typescript
 * // Validar solo body
 * router.post('/users', validateRequest({ body: createUserSchema }), controller.create);
 * 
 * // Validar body y params
 * router.put('/users/:id', validateRequest({ 
 *     body: updateUserSchema,
 *     params: z.object({ id: z.string().uuid() })
 * }), controller.update);
 * 
 * // Validar query params
 * router.get('/users', validateRequest({ 
 *     query: z.object({ page: z.coerce.number().optional() })
 * }), controller.list);
 * ```
 */
export function validateRequest<TBody = unknown, TParams = unknown, TQuery = unknown>(
    config: ValidationConfig<TBody, TParams, TQuery>
) {
    return (req: Request, _res: Response, next: NextFunction): void => {
        const allErrors: ValidationErrorDetail[] = [];

        // Validar body
        if (config.body) {
            const result = config.body.safeParse(req.body);
            if (!result.success) {
                allErrors.push(...formatZodErrors(result.error));
            } else {
                req.body = result.data;
            }
        }

        // Validar params
        if (config.params) {
            const result = config.params.safeParse(req.params);
            if (!result.success) {
                allErrors.push(
                    ...formatZodErrors(result.error).map((e) => ({
                        ...e,
                        field: `params.${e.field}`,
                    }))
                );
            } else {
                req.params = result.data as typeof req.params;
            }
        }

        // Validar query
        if (config.query) {
            const result = config.query.safeParse(req.query);
            if (!result.success) {
                allErrors.push(
                    ...formatZodErrors(result.error).map((e) => ({
                        ...e,
                        field: `query.${e.field}`,
                    }))
                );
            } else {
                req.query = result.data as typeof req.query;
            }
        }

        // Si hay errores, lanzar ValidationError
        if (allErrors.length > 0) {
            throw new ValidationError('Validation failed', allErrors);
        }

        next();
    };
}

/**
 * Wrapper helper para validar solo el body (shorthand más común).
 * 
 * @example
 * ```typescript
 * router.post('/users', validateBody(createUserSchema), controller.create);
 * ```
 */
export function validateBody<T>(schema: ZodSchema<T>) {
    return validateRequest({ body: schema });
}

/**
 * Wrapper helper para validar solo params.
 * 
 * @example
 * ```typescript
 * router.get('/users/:id', validateParams(userIdSchema), controller.getById);
 * ```
 */

export function validateParams<T>(schema: ZodSchema<T>) {
    return validateRequest({ params: schema });
}

/**
 * Wrapper helper para validar solo query.
 * 
 * @example
 * ```typescript
 * router.get('/users', validateQuery(paginationSchema), controller.list);
 * ```
 */
export function validateQuery<T>(schema: ZodSchema<T>) {
    return validateRequest({ query: schema });
}
