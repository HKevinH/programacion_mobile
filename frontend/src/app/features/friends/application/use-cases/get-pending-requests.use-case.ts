import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { FriendRequest } from '../../domain/entities/friend-request.entity';
import { FriendRepository } from '../../domain/repositories/friend.repository';

/**
 * GetPendingRequestsUseCase — Application layer.
 * Retrieves all pending friend requests received by the current user.
 */
@Injectable()
export class GetPendingRequestsUseCase {
    constructor(private readonly friendRepository: FriendRepository) {}

    execute(): Observable<FriendRequest[]> {
        return this.friendRepository.getPendingRequests();
    }
}
