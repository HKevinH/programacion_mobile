import { FriendRequest } from "domain/entities/FriendRequest";

export interface FriendRepository {
    createRequest(request: FriendRequest): Promise<void>;
    findById(requestId: string): Promise<FriendRequest | null>;
    findPending(from: string, to: string): Promise<FriendRequest | null>;
    updateStatus(request: FriendRequest): Promise<void>;
    areFriends(userA: string, userB: string): Promise<boolean>;
    removeFriendship(userA: string, userB: string): Promise<void>;
    // Solicitudes recibidas pendientes (con info del sender)
    findPendingForUser(userId: string): Promise<FriendRequest[]>;
    // Solicitudes enviadas pendientes (con info del receiver)
    findSentByUser(userId: string): Promise<FriendRequest[]>;
    // Amigos (solicitudes ACCEPTED, con info del "otro usuario")
    findFriends(userId: string): Promise<FriendRequest[]>;
}
