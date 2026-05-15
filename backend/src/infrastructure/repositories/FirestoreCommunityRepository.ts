import * as admin from "firebase-admin";
import { Community } from "domain/entities/Community";
import { CommunityRepository } from "domain/repositories/CommunityRepository";

export class FirestoreCommunityRepository implements CommunityRepository {
  private readonly collection: admin.firestore.CollectionReference;

  constructor(firestore: admin.firestore.Firestore) {
    this.collection = firestore.collection("communities");
  }

  async save(community: Community): Promise<void> {
    const data = community.toPrimitives();
    await this.collection.doc(community.id).set(
      {
        ...data,
        createdAt: admin.firestore.Timestamp.fromDate(data.createdAt),
        updatedAt: admin.firestore.Timestamp.fromDate(data.updatedAt),
      },
      { merge: true },
    );
  }

  async findById(id: string): Promise<Community | null> {
    const doc = await this.collection.doc(id).get();
    if (!doc.exists) return null;
    return this.toDomain(doc);
  }

  async findAll(): Promise<Community[]> {
    const snapshot = await this.collection.where("isActive", "==", true).get();
    return snapshot.docs.map((doc) => this.toDomain(doc));
  }

  async search(query: string): Promise<Community[]> {
    // Basic search on name. In Firestore, proper full-text search requires Algolia or similar, 
    // but we can do a simple prefix search or just return all and filter in memory if small.
    // We will do a basic approach: fetch all active and filter in memory for simplicity.
    const all = await this.findAll();
    const lowerQuery = query.toLowerCase();
    return all.filter((c) => c.name.toLowerCase().includes(lowerQuery) || c.description.toLowerCase().includes(lowerQuery));
  }

  private toDomain(doc: admin.firestore.DocumentSnapshot): Community {
    const data = doc.data()!;

    const toDate = (value: unknown): Date => {
      if (value instanceof admin.firestore.Timestamp) return value.toDate();
      return new Date(value as string | number | Date);
    };

    return Community.create({
      id: doc.id,
      name: data.name,
      description: data.description ?? "",
      privacy: data.privacy,
      createdBy: data.createdBy,
      imageUrl: data.imageUrl ?? undefined,
      isActive: data.isActive ?? true,
      createdAt: toDate(data.createdAt),
      updatedAt: toDate(data.updatedAt),
    });
  }
}
