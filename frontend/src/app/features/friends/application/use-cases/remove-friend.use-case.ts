import { Injectable } from '@angular/core';
import { Observable, throwError } from 'rxjs';
import { FriendRepository } from '../../domain/repositories/friend.repository';
import { FriendValidators } from '../validators/friend.validators';

/**
 * RemoveFriendUseCase — Application layer.
 * Orchestrates removing a friend: validates input, delegates to repository.
 */
@Injectable()
export class RemoveFriendUseCase {
    constructor(private readonly friendRepository: FriendRepository) {}

    execute(friendId: string): Observable<void> {
        const errors = FriendValidators.validateUserId(friendId);
        if (errors.length > 0) {
            return throwError(() => new Error(errors.join('\n')));
        }

        return this.friendRepository.removeFriend(friendId.trim());
    }
}
