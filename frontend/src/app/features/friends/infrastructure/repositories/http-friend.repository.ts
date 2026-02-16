import { Injectable } from '@angular/core';
import { Observable, map } from 'rxjs';
import { ApiService } from '../../../../core/services/api.service';
import { TokenService } from '../../../auth/infrastructure/services/token.service';
import {
    ApiSuccessResponse,
    ApiDataResponse,
    FriendRequestDto,
    SendFriendRequestDto,
    AcceptFriendRequestDto,
    RejectFriendRequestDto,
} from '../../application/dtos/friend.dto';
import { FriendRequest } from '../../domain/entities/friend-request.entity';
import { Friend } from '../../domain/entities/friend.entity';
import { FriendRepository } from '../../domain/repositories/friend.repository';
import { FriendMapper } from '../mappers/friend.mapper';

/**
 * HttpFriendRepository — Infrastructure layer.
 * Concrete implementation of FriendRepository using HTTP.
 * This is the ONLY place where API calls for friends happen.
 */
@Injectable()
export class HttpFriendRepository extends FriendRepository {
    constructor(
        private readonly api: ApiService,
        private readonly tokenService: TokenService,
    ) {
        super();
    }

    sendFriendRequest(receiverId: string): Observable<void> {
        const body: SendFriendRequestDto = { to: receiverId };
        return this.api.post<ApiSuccessResponse>('/friends/send-request', body).pipe(
            map(() => void 0),
        );
    }

    acceptFriendRequest(requestId: string): Observable<void> {
        const body: AcceptFriendRequestDto = { requestId };
        return this.api.post<ApiSuccessResponse>('/friends/accept-request', body).pipe(
            map(() => void 0),
        );
    }

    rejectFriendRequest(requestId: string): Observable<void> {
        const body: RejectFriendRequestDto = { requestId };
        return this.api.post<ApiSuccessResponse>('/friends/reject-request', body).pipe(
            map(() => void 0),
        );
    }

    getPendingRequests(): Observable<FriendRequest[]> {
        return this.api.get<ApiDataResponse<FriendRequestDto[]>>('/friends/pending').pipe(
            map(res => FriendMapper.toDomainFriendRequests(res.data)),
        );
    }

    getSentRequests(): Observable<FriendRequest[]> {
        return this.api.get<ApiDataResponse<FriendRequestDto[]>>('/friends/sent').pipe(
            map(res => FriendMapper.toDomainFriendRequests(res.data)),
        );
    }

    getFriends(): Observable<Friend[]> {
        const currentUserId = this.getCurrentUserId();
        return this.api.get<ApiDataResponse<FriendRequestDto[]>>('/friends').pipe(
            map(res => FriendMapper.toDomainFriends(res.data, currentUserId)),
        );
    }

    removeFriend(friendId: string): Observable<void> {
        return this.api.delete<ApiSuccessResponse>(`/friends/remove/${friendId}`).pipe(
            map(() => void 0),
        );
    }

    /**
     * Extracts the current user's ID from the JWT token.
     */
    private getCurrentUserId(): string {
        const token = this.tokenService.getAccessToken();
        if (!token) {
            throw new Error('No authentication token found');
        }
        const payload = this.tokenService.decodePayload(token);
        // Firebase JWT uses 'user_id' or 'sub' for the user ID
        const userId = payload?.['user_id'] ?? payload?.['sub'] ?? payload?.['uid'];
        if (!userId || typeof userId !== 'string') {
            throw new Error('Unable to extract user ID from token');
        }
        return userId;
    }
}
