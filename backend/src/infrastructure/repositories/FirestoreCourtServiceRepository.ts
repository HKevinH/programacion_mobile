import * as admin from 'firebase-admin';
import { CourtServiceRepository } from "domain/repositories/CourtServiceRepository";
import { CourtService } from 'domain/entities/CourtService';

export class FirestoreCourtServiceRepository implements CourtServiceRepository {
    private readonly collection: admin.firestore.CollectionReference;

    constructor(firestore: admin.firestore.Firestore) {
        this.collection = firestore.collection('court_services');
    }

    async save(service: CourtService): Promise<void> {
        const data = service.toPrimitives();
        await this.collection.doc(service.id).set(data, { merge: true });
    }

    async findById(id: string): Promise<CourtService | null> {
        const doc = await this.collection.doc(id).get();
        if (!doc.exists) return null;
        return this.toDomain(doc);
    }

    async findByName(name: string): Promise<CourtService | null> {
        const snapshot = await this.collection
            .where('name', '==', name.trim())
            .limit(1)
            .get();
        if (snapshot.empty) return null;
        return this.toDomain(snapshot.docs[0]);
    }

    async findAll(): Promise<CourtService[]> {
        const snapshot = await this.collection.get();
        return snapshot.docs.map((doc) => this.toDomain(doc));
    }

    async delete(id: string): Promise<void> {
        await this.collection.doc(id).delete();
    }

    async update(service: CourtService): Promise<void> {
        const data = service.toPrimitives();
        await this.collection.doc(service.id).update(data);
    }

    private toDomain(doc: admin.firestore.DocumentSnapshot): CourtService {
        const data = doc.data()!;
        return CourtService.create({
            id: doc.id,
            name: data.name,
            iconKey: data.iconKey,
            isActive: data.isActive,
            createdAt: data.createdAt.toDate(),
            updatedAt: data.updatedAt.toDate(),
        });
    }
}
