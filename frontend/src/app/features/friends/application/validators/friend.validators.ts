/**
 * FriendValidators — Application layer.
 * Validation logic for friend operations.
 */
export class FriendValidators {
    /**
     * Validate user ID for friend request.
     */
    static validateUserId(userId: string): string[] {
        const errors: string[] = [];

        if (!userId || userId.trim().length === 0) {
            errors.push('El ID del usuario es requerido');
        }

        return errors;
    }

    /**
     * Validate request ID for accept/reject.
     */
    static validateRequestId(requestId: string): string[] {
        const errors: string[] = [];

        if (!requestId || requestId.trim().length === 0) {
            errors.push('El ID de la solicitud es requerido');
        }

        return errors;
    }
}
