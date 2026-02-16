import { Injectable } from '@angular/core';
import { Observable, throwError } from 'rxjs';
import { FriendRepository } from '../../domain/repositories/friend.repository';
import { FriendValidators } from '../validators/friend.validators';

/**
 * RejectFriendRequestUseCase — Application layer.
 * Orchestrates rejecting a friend request: validates input, delegates to repository.
 */
@Injectable()
export class RejectFriendRequestUseCase {
    constructor(private readonly friendRepository: FriendRepository) {}

    execute(requestId: string): Observable<void> {
        const errors = FriendValidators.validateRequestId(requestId);
        if (errors.length > 0) {
            return throwError(() => new Error(errors.join('\n')));
        }

        return this.friendRepository.rejectFriendRequest(requestId.trim());
    }
}
