import { Injectable } from '@angular/core';
import { Observable, throwError } from 'rxjs';
import { FriendRepository } from '../../domain/repositories/friend.repository';
import { FriendValidators } from '../validators/friend.validators';

/**
 * SendFriendRequestUseCase — Application layer.
 * Orchestrates sending a friend request: validates input, delegates to repository.
 */
@Injectable()
export class SendFriendRequestUseCase {
    constructor(private readonly friendRepository: FriendRepository) {}

    execute(receiverId: string): Observable<void> {
        const errors = FriendValidators.validateUserId(receiverId);
        if (errors.length > 0) {
            return throwError(() => new Error(errors.join('\n')));
        }

        return this.friendRepository.sendFriendRequest(receiverId.trim());
    }
}
