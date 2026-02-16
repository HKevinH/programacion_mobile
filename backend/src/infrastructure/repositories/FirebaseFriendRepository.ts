import * as admin from 'firebase-admin';
import { FriendRepository } from "domain/repositories/FriendRepository";
import { FriendRequest, FriendRequestStatus, UserInfo } from "domain/entities/FriendRequest";

/**
 * FirebaseFriendRepository.ts
 * @description Implementación de FriendRepository usando Firestore.
 */

export class FirebaseFriendRepository implements FriendRepository {
    private readonly collection: admin.firestore.CollectionReference;
    private readonly usersCollection: admin.firestore.CollectionReference;

    constructor(firestore: admin.firestore.Firestore) {
        this.collection = firestore.collection('friendships');
        this.usersCollection = firestore.collection('users');
    }

    async createRequest(request: FriendRequest): Promise<void> {
        const data = request.toPrimitives();
        await this.collection.doc(data.id).set({
            senderId: data.senderId,
            receiverId: data.receiverId,
            status: data.status,
            createdAt: admin.firestore.Timestamp.fromDate(data.createdAt),
            updatedAt: admin.firestore.Timestamp.fromDate(data.updatedAt),
        });
    }

    async findById(requestId: string): Promise<FriendRequest | null> {
        const doc = await this.collection.doc(requestId).get();
        if (!doc.exists) return null;
        
        const data = doc.data()!;
        return FriendRequest.create({
            id: doc.id,
            senderId: data.senderId,
            receiverId: data.receiverId,
            status: data.status,
            createdAt: data.createdAt.toDate(),
            updatedAt: data.updatedAt.toDate(),
        });
    }

    async findPending(from: string, to: string): Promise<FriendRequest | null> {
        const snapshot = await this.collection
            .where('senderId', '==', from)
            .where('receiverId', '==', to)
            .where('status', '==', FriendRequestStatus.PENDING)
            .limit(1)
            .get();
        if (snapshot.empty) return null;
        const doc = snapshot.docs[0];
        const data = doc.data();

        return FriendRequest.create({
            id: doc.id,
            senderId: data.senderId,
            receiverId: data.receiverId,
            status: data.status,
            createdAt: data.createdAt.toDate(),
            updatedAt: data.updatedAt.toDate(),
        });
    }

    async updateStatus(request: FriendRequest): Promise<void> {
        await this.collection.doc(request.id).update({
            status: request.status,
            updatedAt: admin.firestore.Timestamp.fromDate(request.updatedAt),
        });
    }

    async areFriends(userA: string, userB: string): Promise<boolean> {
        // Buscar en ambas direcciones
        const snapshot1 = await this.collection
            .where('senderId', '==', userA)
            .where('receiverId', '==', userB)
            .where('status', '==', FriendRequestStatus.ACCEPTED)
            .limit(1)
            .get();
        
        if (!snapshot1.empty) return true;
        
        const snapshot2 = await this.collection
            .where('senderId', '==', userB)
            .where('receiverId', '==', userA)
            .where('status', '==', FriendRequestStatus.ACCEPTED)
            .limit(1)
            .get();
        
        return !snapshot2.empty;
    }

    async removeFriendship(userA: string, userB: string): Promise<void> {
        // Buscar en ambas direcciones
        let snapshot = await this.collection
            .where('senderId', '==', userA)
            .where('receiverId', '==', userB)
            .where('status', '==', FriendRequestStatus.ACCEPTED)
            .limit(1)
            .get();
        
        if (snapshot.empty) {
            snapshot = await this.collection
                .where('senderId', '==', userB)
                .where('receiverId', '==', userA)
                .where('status', '==', FriendRequestStatus.ACCEPTED)
                .limit(1)
                .get();
        }
        
        if (!snapshot.empty) {
            await snapshot.docs[0].ref.delete();
        }
    }

    async findPendingForUser(userId: string): Promise<FriendRequest[]> {
        const snapshot = await this.collection
            .where('receiverId', '==', userId)
            .where('status', '==', FriendRequestStatus.PENDING)
            .get();
        
        const requests: FriendRequest[] = [];
        for (const doc of snapshot.docs) {
            const data = doc.data();
            const senderInfo = await this.getUserInfo(data.senderId);
            
            requests.push(FriendRequest.create({
                id: doc.id,
                senderId: data.senderId,
                receiverId: data.receiverId,
                status: data.status,
                createdAt: data.createdAt.toDate(),
                updatedAt: data.updatedAt.toDate(),
                senderInfo,
            }));
        }
        return requests;
    }

    async findSentByUser(userId: string): Promise<FriendRequest[]> {
        const snapshot = await this.collection
            .where('senderId', '==', userId)
            .where('status', '==', FriendRequestStatus.PENDING)
            .get();
        
        const requests: FriendRequest[] = [];
        for (const doc of snapshot.docs) {
            const data = doc.data();
            const receiverInfo = await this.getUserInfo(data.receiverId);
            
            requests.push(FriendRequest.create({
                id: doc.id,
                senderId: data.senderId,
                receiverId: data.receiverId,
                status: data.status,
                createdAt: data.createdAt.toDate(),
                updatedAt: data.updatedAt.toDate(),
                receiverInfo,
            }));
        }
        return requests;
    }

    async findFriends(userId: string): Promise<FriendRequest[]> {
        const friends: FriendRequest[] = [];
        
        const asSenderSnapshot = await this.collection
            .where('senderId', '==', userId)
            .where('status', '==', FriendRequestStatus.ACCEPTED)
            .get();
        
        for (const doc of asSenderSnapshot.docs) {
            const data = doc.data();
            const receiverInfo = await this.getUserInfo(data.receiverId);
            
            friends.push(FriendRequest.create({
                id: doc.id,
                senderId: data.senderId,
                receiverId: data.receiverId,
                status: data.status,
                createdAt: data.createdAt.toDate(),
                updatedAt: data.updatedAt.toDate(),
                receiverInfo,
            }));
        }
        
        // Buscar donde el usuario es receiver
        const asReceiverSnapshot = await this.collection
            .where('receiverId', '==', userId)
            .where('status', '==', FriendRequestStatus.ACCEPTED)
            .get();
        
        for (const doc of asReceiverSnapshot.docs) {
            const data = doc.data();
            const senderInfo = await this.getUserInfo(data.senderId);
            
            friends.push(FriendRequest.create({
                id: doc.id,
                senderId: data.senderId,
                receiverId: data.receiverId,
                status: data.status,
                createdAt: data.createdAt.toDate(),
                updatedAt: data.updatedAt.toDate(),
                senderInfo,
            }));
        }
        
        return friends;
    }

    private async getUserInfo(userId: string): Promise<UserInfo | null> {
        const userDoc = await this.usersCollection.doc(userId).get();
        if (!userDoc.exists) return null;
        
        const userData = userDoc.data()!;
        return {
            id: userId,
            name: userData.name || userData.displayName || userData.firstName + ' ' + userData.lastName || 'Usuario',
            email: userData.email || '',
            photoUrl: userData.photoUrl || userData.photoURL || null,
            isOnline: userData.isOnline || false,
        };
    }
}