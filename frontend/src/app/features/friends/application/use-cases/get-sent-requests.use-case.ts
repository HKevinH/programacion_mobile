import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { FriendRequest } from '../../domain/entities/friend-request.entity';
import { FriendRepository } from '../../domain/repositories/friend.repository';

/**
 * GetSentRequestsUseCase — Application layer.
 * Retrieves all friend requests sent by the current user.
 */
@Injectable()
export class GetSentRequestsUseCase {
    constructor(private readonly friendRepository: FriendRepository) {}

    execute(): Observable<FriendRequest[]> {
        return this.friendRepository.getSentRequests();
    }
}
