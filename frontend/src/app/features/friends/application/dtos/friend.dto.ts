/**
 * DTOs for the Friends feature — Application layer.
 * Data transfer objects between layers.
 */

// ========== Request DTOs ==========

export interface SendFriendRequestDto {
    readonly to: string;
}

export interface AcceptFriendRequestDto {
    readonly requestId: string;
}

export interface RejectFriendRequestDto {
    readonly requestId: string;
}

// ========== Response DTOs ==========

export interface UserInfoDto {
    readonly id: string;
    readonly name: string;
    readonly email: string;
    readonly photoUrl: string | null;
    readonly isOnline: boolean;
    readonly lastSeen?: string | null;
}

export interface FriendRequestDto {
    readonly id: string;
    readonly senderId: string;
    readonly receiverId: string;
    readonly status: string;
    readonly createdAt: string;
    readonly updatedAt: string;
    readonly senderInfo: UserInfoDto | null;
    readonly receiverInfo: UserInfoDto | null;
}

// ========== API Response Wrappers ==========

export interface ApiSuccessResponse {
    readonly success: boolean;
    readonly message: string;
}

export interface ApiDataResponse<T> {
    readonly success: boolean;
    readonly data: T;
}
