/**
 * Barrel export para todos los schemas de validación.
 * Facilita importar schemas desde un único punto.
 *
 * @example
 * ```typescript
 * import { createUserSchema, loginUserSchema } from '../schemas';
 * ```
 */

export * from './user.schema';
export * from './friends.schema';
export * from './message.schema';
export * from './sports.schema';
export * from './push.schema';
export * from './court.schema';
export * from './group.schema';
