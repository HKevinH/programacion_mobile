import { FriendRequest, UserInfo } from './friend-request.entity';

/**
 * Friend — Derived view from an accepted FriendRequest.
 * Represents a confirmed friendship for UI convenience.
 */
export interface Friend {
    readonly requestId: string;
    readonly friendId: string;
    readonly friendName: string;
    readonly friendEmail: string;
    readonly friendPhotoUrl: string | null;
    readonly isOnline: boolean;
    readonly lastSeen?: Date | null;
    readonly friendshipDate: Date;
}

/**
 * Factory function to create a Friend from a FriendRequest.
 * Used when displaying the friends list.
 */
export function createFriendFromRequest(
    request: FriendRequest,
    currentUserId: string
): Friend {
    const friendInfo: UserInfo | null = request.senderId === currentUserId 
        ? request.receiverInfo 
        : request.senderInfo;

    return {
        requestId: request.id,
        friendId: friendInfo?.id ?? (request.senderId === currentUserId ? request.receiverId : request.senderId),
        friendName: friendInfo?.name ?? 'Usuario',
        friendEmail: friendInfo?.email ?? '',
        friendPhotoUrl: friendInfo?.photoUrl ?? null,
        isOnline: friendInfo?.isOnline ?? false,
        lastSeen: friendInfo?.lastSeen ?? null,
        friendshipDate: request.createdAt,
    };
}

