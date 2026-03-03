/**
 * @title FriendRequest Entity
 * @description Representa una solicitud/relación de amistad entre dos usuarios.
 * Unifica el ciclo completo: solicitud, aceptación, rechazo y amistad.
 */

export enum FriendRequestStatus {
    PENDING = 'pending',
    ACCEPTED = 'accepted',
    REJECTED = 'rejected',
}

export interface UserInfo {
    id: string;
    name: string;
    email: string;
    photoUrl: string | null;
    isOnline: boolean;
    lastSeen: Date | null;
}

export class FriendRequest {
    private readonly _id: string;
    private readonly _senderId: string;
    private readonly _receiverId: string;
    private _status: FriendRequestStatus;
    private readonly _createdAt: Date;
    private _updatedAt: Date;
    // Info adicional del usuario (se rellena al consultar)
    private _senderInfo: UserInfo | null;
    private _receiverInfo: UserInfo | null;

    constructor(props: {
        id: string;
        senderId: string;
        receiverId: string;
        status: FriendRequestStatus;
        createdAt: Date;
        updatedAt: Date;
        senderInfo?: UserInfo | null;
        receiverInfo?: UserInfo | null;
    }) {
        if (props.senderId === props.receiverId) {
            throw new Error('El senderId y receiverId no pueden ser iguales');
        }

        this._id = props.id;
        this._senderId = props.senderId;
        this._receiverId = props.receiverId;
        this._status = props.status;
        this._createdAt = props.createdAt;
        this._updatedAt = props.updatedAt;
        this._senderInfo = props.senderInfo ?? null;
        this._receiverInfo = props.receiverInfo ?? null;
    }

    static create(props: {
        id: string;
        senderId: string;
        receiverId: string;
        status?: FriendRequestStatus;
        createdAt?: Date;
        updatedAt?: Date;
        senderInfo?: UserInfo | null;
        receiverInfo?: UserInfo | null;
    }): FriendRequest {
        const now = new Date();
        return new FriendRequest({
            id: props.id,
            senderId: props.senderId,
            receiverId: props.receiverId,
            status: props.status ?? FriendRequestStatus.PENDING,
            createdAt: props.createdAt || now,
            updatedAt: props.updatedAt || now,
            senderInfo: props.senderInfo ?? null,
            receiverInfo: props.receiverInfo ?? null,
        });
    }

    accept() {
        if (this._status !== FriendRequestStatus.PENDING) {
            throw new Error('Solo se pueden aceptar solicitudes pendientes');
        }
        this._status = FriendRequestStatus.ACCEPTED;
        this._updatedAt = new Date();
    }

    reject() {
        if (this._status !== FriendRequestStatus.PENDING) {
            throw new Error('Solo se pueden rechazar solicitudes pendientes');
        }
        this._status = FriendRequestStatus.REJECTED;
        this._updatedAt = new Date();
    }

    get id(): string {
        return this._id;
    }

    get senderId(): string {
        return this._senderId;
    }

    get receiverId(): string {
        return this._receiverId;
    }

    get status(): FriendRequestStatus {
        return this._status;
    }

    set status(status: FriendRequestStatus) {
        this._status = status;
        this._updatedAt = new Date();
    }

    get createdAt(): Date {
        return this._createdAt;
    }

    get updatedAt(): Date {
        return this._updatedAt;
    }

    get senderInfo(): UserInfo | null {
        return this._senderInfo;
    }

    set senderInfo(info: UserInfo | null) {
        this._senderInfo = info;
    }

    get receiverInfo(): UserInfo | null {
        return this._receiverInfo;
    }

    set receiverInfo(info: UserInfo | null) {
        this._receiverInfo = info;
    }

    /**
     * Devuelve el ID del amigo relativo al userId dado.
     * Útil para obtener "el otro usuario" en una relación aceptada.
     */
    getFriendId(currentUserId: string): string {
        return this._senderId === currentUserId ? this._receiverId : this._senderId;
    }

    /**
     * Devuelve la información del amigo relativo al userId dado.
     */
    getFriendInfo(currentUserId: string): UserInfo | null {
        return this._senderId === currentUserId ? this._receiverInfo : this._senderInfo;
    }

    toPrimitives() {
        return {
            id: this._id,
            senderId: this._senderId,
            receiverId: this._receiverId,
            status: this._status,
            createdAt: this._createdAt,
            updatedAt: this._updatedAt,
            senderInfo: this._senderInfo,
            receiverInfo: this._receiverInfo,
        };
    }
}
