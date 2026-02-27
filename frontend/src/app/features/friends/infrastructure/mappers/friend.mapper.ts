import { FriendRequestDto, UserInfoDto } from '../../application/dtos/friend.dto';
import { FriendRequest, UserInfo, createFriendRequest } from '../../domain/entities/friend-request.entity';
import { Friend, createFriendFromRequest } from '../../domain/entities/friend.entity';

/**
 * FriendMapper — Infrastructure layer.
 * Maps between DTOs (API responses) and Domain entities.
 */
export class FriendMapper {
    /**
     * Map UserInfoDto to UserInfo domain entity.
     */
    static toDomainUserInfo(dto: UserInfoDto | null): UserInfo | null {
        if (!dto) return null;
        return {
            id: dto.id,
            name: dto.name,
            email: dto.email,
            photoUrl: dto.photoUrl,
            isOnline: dto.isOnline,
            lastSeen: dto.lastSeen ? new Date(dto.lastSeen) : null,
        };
    }

    /**
     * Map FriendRequestDto to FriendRequest domain entity.
     */
    static toDomainFriendRequest(dto: FriendRequestDto): FriendRequest {
        return createFriendRequest({
            id: dto.id,
            senderId: dto.senderId,
            receiverId: dto.receiverId,
            status: dto.status as 'pending' | 'accepted' | 'rejected',
            createdAt: new Date(dto.createdAt),
            updatedAt: new Date(dto.updatedAt),
            senderInfo: this.toDomainUserInfo(dto.senderInfo),
            receiverInfo: this.toDomainUserInfo(dto.receiverInfo),
        });
    }

    /**
     * Map array of FriendRequestDto to array of FriendRequest domain entities.
     */
    static toDomainFriendRequests(dtos: FriendRequestDto[]): FriendRequest[] {
        return dtos.map(dto => this.toDomainFriendRequest(dto));
    }

    /**
     * Map FriendRequestDto to Friend domain entity for friends list.
     */
    static toDomainFriend(dto: FriendRequestDto, currentUserId: string): Friend {
        const request = this.toDomainFriendRequest(dto);
        return createFriendFromRequest(request, currentUserId);
    }

    /**
     * Map array of FriendRequestDto to array of Friend domain entities.
     */
    static toDomainFriends(dtos: FriendRequestDto[], currentUserId: string): Friend[] {
        return dtos.map(dto => this.toDomainFriend(dto, currentUserId));
    }
}
