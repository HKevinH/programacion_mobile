import * as admin from "firebase-admin";
import { Group } from "domain/entities/Group";
import { GroupRepository } from "domain/repositories/GroupRepository";

export class FirestoreGroupRepository implements GroupRepository {
  private readonly collection: admin.firestore.CollectionReference;

  constructor(firestore: admin.firestore.Firestore) {
    this.collection = firestore.collection("groups");
  }

  async save(group: Group): Promise<void> {
    const data = group.toPrimitives();
    await this.collection.doc(group.id).set(
      {
        ...data,
        eventDateTime: admin.firestore.Timestamp.fromDate(data.eventDateTime),
        createdAt: admin.firestore.Timestamp.fromDate(data.createdAt),
        updatedAt: admin.firestore.Timestamp.fromDate(data.updatedAt),
      },
      { merge: true },
    );
  }

  async update(group: Group): Promise<void> {
    await this.save(group);
  }

  async findById(id: string): Promise<Group | null> {
    const doc = await this.collection.doc(id).get();
    if (!doc.exists) return null;
    return this.toDomain(doc);
  }

  async findByIds(ids: string[]): Promise<Group[]> {
    if (ids.length === 0) {
      return [];
    }

    const chunks: string[][] = [];
    for (let i = 0; i < ids.length; i += 10) {
      chunks.push(ids.slice(i, i + 10));
    }

    const snapshots = await Promise.all(
      chunks.map((chunk) =>
        this.collection
          .where(admin.firestore.FieldPath.documentId(), "in", chunk)
          .get(),
      ),
    );

    return snapshots.flatMap((snapshot) => snapshot.docs.map((doc) => this.toDomain(doc)));
  }

  private toDomain(doc: admin.firestore.DocumentSnapshot): Group {
    const data = doc.data()!;

    const toDate = (value: unknown): Date => {
      if (value instanceof admin.firestore.Timestamp) return value.toDate();
      return new Date(value as string | number | Date);
    };

    return Group.create({
      id: doc.id,
      name: data.name,
      description: data.description ?? null,
      sportId: data.sportId,
      eventDateTime: toDate(data.eventDateTime),
      courtReservationId: data.courtReservationId ?? null,
      createdBy: data.createdBy,
      isActive: data.isActive ?? true,
      createdAt: toDate(data.createdAt),
      updatedAt: toDate(data.updatedAt),
    });
  }
}
