import * as admin from "firebase-admin";
import { Court } from "domain/entities/Court";
import { CourtRepository } from "domain/repositories/CourtRepository";

export class FirestoreCourtRepository implements CourtRepository {
  private readonly collection: admin.firestore.CollectionReference;

  constructor(firestore: admin.firestore.Firestore) {
    this.collection = firestore.collection("courts");
  }

  async save(court: Court): Promise<void> {
    const data = court.toPrimitives();
    await this.collection.doc(court.id).set(
      {
        ...data,
        createdAt: admin.firestore.Timestamp.fromDate(data.createdAt),
        updatedAt: admin.firestore.Timestamp.fromDate(data.updatedAt),
      },
      { merge: true },
    );
  }

  async findById(id: string): Promise<Court | null> {
    const doc = await this.collection.doc(id).get();
    if (!doc.exists) {
      return null;
    }

    return this.toDomain(doc);
  }

  async findByLandlordId(landlordId: string): Promise<Court[]> {
    const snapshot = await this.collection.where("landlordId", "==", landlordId).get();

    return snapshot.docs
      .map((doc) => this.toDomain(doc))
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  async findRecent(limit: number): Promise<Court[]> {
    const snapshot = await this.collection
      .orderBy("createdAt", "desc")
      .limit(limit)
      .get();
    return snapshot.docs.map((doc) => this.toDomain(doc));
  }

  async findRecentActive(limit: number): Promise<Court[]> {
    const snapshot = await this.collection
      .where("isActive", "==", true)
      .orderBy("createdAt", "desc")
      .limit(limit)
      .get();
    return snapshot.docs.map((doc) => this.toDomain(doc));
  }

  async findActiveBySports(sportIds: string[], limit: number): Promise<Court[]> {
    if (!Array.isArray(sportIds) || sportIds.length === 0) {
      return [];
    }

    const safeSportIds = sportIds.slice(0, 10);
    const snapshot = await this.collection
      .where("isActive", "==", true)
      .where("sportIds", "array-contains-any", safeSportIds)
      .orderBy("createdAt", "desc")
      .limit(limit)
      .get();
    return snapshot.docs.map((doc) => this.toDomain(doc));
  }

  async update(court: Court): Promise<void> {
    const data = court.toPrimitives();
    await this.collection.doc(court.id).update({
      ...data,
      updatedAt: admin.firestore.Timestamp.fromDate(data.updatedAt),
    });
  }

  private toDomain(doc: admin.firestore.DocumentSnapshot): Court {
    const data = doc.data()!;
    const createdAt =
      data.createdAt instanceof admin.firestore.Timestamp
        ? data.createdAt.toDate()
        : new Date(data.createdAt);
    const updatedAt =
      data.updatedAt instanceof admin.firestore.Timestamp
        ? data.updatedAt.toDate()
        : new Date(data.updatedAt);

    return Court.create({
      id: doc.id,
      landlordId: data.landlordId,
      name: data.name,
      description: data.description,
      location: {
        latitude: Number(data.location?.latitude ?? data.latitude),
        longitude: Number(data.location?.longitude ?? data.longitude),
      },
      address: data.address ?? null,
      sportIds: Array.isArray(data.sportIds) ? data.sportIds : [],
      serviceIds: Array.isArray(data.serviceIds) ? data.serviceIds : [],
      rentalPrice: Number(data.rentalPrice),
      allowsOnlinePayment: Boolean(data.allowsOnlinePayment),
      imageUrls: Array.isArray(data.imageUrls) ? data.imageUrls : [],
      isActive: data.isActive ?? true,
      createdAt,
      updatedAt,
    });
  }
}
