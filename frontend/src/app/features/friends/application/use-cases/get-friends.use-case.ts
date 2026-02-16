import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Friend } from '../../domain/entities/friend.entity';
import { FriendRepository } from '../../domain/repositories/friend.repository';

/**
 * GetFriendsUseCase — Application layer.
 * Retrieves all friends of the current user.
 */
@Injectable()
export class GetFriendsUseCase {
    constructor(private readonly friendRepository: FriendRepository) {}

    execute(): Observable<Friend[]> {
        return this.friendRepository.getFriends();
    }
}
