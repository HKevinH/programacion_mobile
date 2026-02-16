/**
 * @title Friend Entity
 * @description Representa una relación de amistad entre dos usuarios.
 */

export class Friend {
    private readonly _friendId: string;
    private readonly _friendName: string;
    private readonly _friendEmail: string;
    private readonly _friendPhotoUrl: string | null;
    private readonly _isOnline: boolean;
    private readonly _friendshipDate: Date;

    constructor(props: {
        friendId: string;
        friendName: string;
        friendEmail: string;
        friendPhotoUrl: string | null;
        isOnline: boolean;
        friendshipDate: Date;
    }) {
        this._friendId = props.friendId;
        this._friendName = props.friendName;
        this._friendEmail = props.friendEmail;
        this._friendPhotoUrl = props.friendPhotoUrl;
        this._isOnline = props.isOnline;
        this._friendshipDate = props.friendshipDate;
    }

    static create(props: {
        friendId: string;
        friendName: string;
        friendEmail: string;
        friendPhotoUrl?: string | null;
        isOnline?: boolean;
        friendshipDate?: Date;
    }): Friend {
        return new Friend({
            friendId: props.friendId,
            friendName: props.friendName,
            friendEmail: props.friendEmail,
            friendPhotoUrl: props.friendPhotoUrl ?? null,
            isOnline: props.isOnline ?? false,
            friendshipDate: props.friendshipDate ?? new Date(),
        });
    }

    get friendId(): string {
        return this._friendId;
    }

    get friendName(): string {
        return this._friendName;
    }

    get friendEmail(): string {
        return this._friendEmail;
    }

    get friendPhotoUrl(): string | null {
        return this._friendPhotoUrl;
    }

    get isOnline(): boolean {
        return this._isOnline;
    }

    get friendshipDate(): Date {
        return this._friendshipDate;
    }

    toPlainObject(): {
        friendId: string;
        friendName: string;
        friendEmail: string;
        friendPhotoUrl: string | null;
        isOnline: boolean;
        friendshipDate: Date;
    } {
        return {
            friendId: this._friendId,
            friendName: this._friendName,
            friendEmail: this._friendEmail,
            friendPhotoUrl: this._friendPhotoUrl,
            isOnline: this._isOnline,
            friendshipDate: this._friendshipDate,
        };
    }
}
