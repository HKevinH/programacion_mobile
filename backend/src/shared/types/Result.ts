/**
 * Generic result type for use case responses.
 */
export type Result<T, E = Error> =
    | { success: true; data: T }
    | { success: false; error: E };

export function ok<T>(data: T): Result<T, never> {
    return { success: true, data };
}

export function fail<E>(error: E): Result<never, E> {
    return { success: false, error };
}

/**
 * Pagination types
 */
export interface PaginationParams {
    page: number;
    limit: number;
}

export interface PaginatedResult<T> {
    data: T[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
}
