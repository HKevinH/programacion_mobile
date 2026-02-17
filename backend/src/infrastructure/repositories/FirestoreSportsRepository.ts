import * as admin from 'firebase-admin';
import { SportsRepository } from "domain/repositories/SportsRepository";
import { Sports } from 'domain/entities/Sports';

/**
 * FirestoreSportsRepository.ts
 * @description Implementación de SportsRepository usando Firestore.
 */

export class FirestoreSportsRepository implements SportsRepository {
    private readonly collection: admin.firestore.CollectionReference;


    constructor(firestore: admin.firestore.Firestore) {
        this.collection = firestore.collection('sports');
    }


    async save(sport: Sports): Promise<void> {
        const data = sport.toPrimitives();
        await this.collection.doc(sport.id).set(data, { merge: true });
    }

    async findById(id: string): Promise<Sports | null> {
        const doc = await this.collection.doc(id).get();
        if (!doc.exists) return null;
        return this.toDomain(doc);
    }

    async findByName(name: string): Promise<Sports | null> {
        const snapshot = await this.collection
            .where('name', '==', name.trim())
            .limit(1)
            .get();
        if (snapshot.empty) return null;
        return this.toDomain(snapshot.docs[0]);
    }

    async findAll(): Promise<Sports[]> {
        const snapshot = await this.collection.get();
        return snapshot.docs.map((doc) => this.toDomain(doc));
    }

    async delete(id: string): Promise<void> {
        await this.collection.doc(id).delete();
    }

    async update(sport: Sports): Promise<void> {
        const data = sport.toPrimitives();
        await this.collection.doc(sport.id).update(data);
    }

    private toDomain(doc: admin.firestore.DocumentSnapshot): Sports {
        const data = doc.data()!;
        return Sports.create({
            id: doc.id,
            name: data.name,
            iconKey: data.iconKey ?? data.icon,
            isActive: data.isActive,
            createdAt: data.createdAt.toDate(),
            updatedAt: data.updatedAt.toDate(),
        });
    }
}
