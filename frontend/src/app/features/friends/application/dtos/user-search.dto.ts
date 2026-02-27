export interface UserSearchResultDto {
    readonly id: string;
    readonly firstName: string;
    readonly lastName: string;
    readonly fullName: string;
    readonly email: string;
    readonly isOnline: boolean;
    readonly photoUrl?: string | null;
    readonly lastSeen?: string | null;
}

export interface ApiDataResponse<T> {
    readonly success: boolean;
    readonly data: T;
}
