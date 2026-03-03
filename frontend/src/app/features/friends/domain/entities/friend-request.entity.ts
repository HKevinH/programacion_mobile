/**
 * FriendRequestStatus — Domain value object.
 * Represents the possible states of a friend request.
 */
export type FriendRequestStatus = 'pending' | 'accepted' | 'rejected';

/**
 * UserInfo — Information about a user in a friendship context.
 */
export interface UserInfo {
    readonly id: string;
    readonly name: string;
    readonly email: string;
    readonly photoUrl: string | null;
    readonly isOnline: boolean;
    readonly lastSeen?: Date | null;
}

/**
 * FriendRequest Entity — Domain layer.
 * Unified entity that handles the entire friend request cycle.
 * Pure domain object without framework dependencies.
 */
export interface FriendRequest {
    readonly id: string;
    readonly senderId: string;
    readonly receiverId: string;
    readonly status: FriendRequestStatus;
    readonly createdAt: Date;
    readonly updatedAt: Date;
    readonly senderInfo: UserInfo | null;
    readonly receiverInfo: UserInfo | null;
}

/**
 * Factory function to create a FriendRequest domain object.
 */
export function createFriendRequest(
    data: Partial<FriendRequest> & Pick<FriendRequest, 'id' | 'senderId' | 'receiverId'>
): FriendRequest {
    return {
        id: data.id,
        senderId: data.senderId,
        receiverId: data.receiverId,
        status: data.status ?? 'pending',
        createdAt: data.createdAt ? new Date(data.createdAt) : new Date(),
        updatedAt: data.updatedAt ? new Date(data.updatedAt) : new Date(),
        senderInfo: data.senderInfo ?? null,
        receiverInfo: data.receiverInfo ?? null,
    };
}

/**
 * Helper to get friend info from a FriendRequest relative to current user.
 */
export function getFriendFromRequest(request: FriendRequest, currentUserId: string): UserInfo | null {
    if (request.senderId === currentUserId) {
        return request.receiverInfo;
    }
    return request.senderInfo;
}

