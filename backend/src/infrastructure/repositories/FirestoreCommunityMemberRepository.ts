import * as admin from "firebase-admin";
import { CommunityMember } from "domain/entities/CommunityMember";
import { CommunityMemberRepository } from "domain/repositories/CommunityMemberRepository";

export class FirestoreCommunityMemberRepository implements CommunityMemberRepository {
  private readonly collection: admin.firestore.CollectionReference;

  constructor(firestore: admin.firestore.Firestore) {
    this.collection = firestore.collection("communityMembers");
  }

  async save(member: CommunityMember): Promise<void> {
    const data = member.toPrimitives();
    await this.collection.doc(member.id).set(
      {
        ...data,
        joinedAt: admin.firestore.Timestamp.fromDate(data.joinedAt),
        updatedAt: admin.firestore.Timestamp.fromDate(data.updatedAt),
      },
      { merge: true },
    );
  }

  async findById(id: string): Promise<CommunityMember | null> {
    const doc = await this.collection.doc(id).get();
    if (!doc.exists) return null;
    return this.toDomain(doc);
  }

  async findByCommunityId(communityId: string): Promise<CommunityMember[]> {
    const snapshot = await this.collection
      .where("communityId", "==", communityId)
      .get();
    const members = snapshot.docs.map((doc) => this.toDomain(doc));
    return members.sort((a, b) => a.joinedAt.getTime() - b.joinedAt.getTime());
  }

  async findByUserId(userId: string): Promise<CommunityMember[]> {
    const snapshot = await this.collection
      .where("userId", "==", userId)
      .get();
    return snapshot.docs.map((doc) => this.toDomain(doc));
  }

  async countApprovedByCommunityIds(communityIds: string[]): Promise<Map<string, number>> {
    const counts = new Map<string, number>(communityIds.map((id) => [id, 0]));
    if (communityIds.length === 0) return counts;

    // Firestore 'in' operator supports up to 30 values per query
    const chunks: string[][] = [];
    for (let i = 0; i < communityIds.length; i += 30) {
      chunks.push(communityIds.slice(i, i + 30));
    }

    for (const chunk of chunks) {
      const snapshot = await this.collection
        .where("communityId", "in", chunk)
        .get();
      for (const doc of snapshot.docs) {
        const data = doc.data();
        if (data.status !== "approved") continue;
        const cId = data.communityId as string;
        counts.set(cId, (counts.get(cId) ?? 0) + 1);
      }
    }

    return counts;
  }

  async findByCommunityAndUser(communityId: string, userId: string): Promise<CommunityMember | null> {
    const snapshot = await this.collection
      .where("userId", "==", userId)
      .get();
    const doc = snapshot.docs.find((d) => d.data().communityId === communityId);
    if (!doc) return null;
    return this.toDomain(doc);
  }

  async remove(communityId: string, userId: string): Promise<void> {
    const member = await this.findByCommunityAndUser(communityId, userId);
    if (!member) return;
    await this.collection.doc(member.id).delete();
  }

  private toDomain(doc: admin.firestore.DocumentSnapshot): CommunityMember {
    const data = doc.data()!;

    const toDate = (value: unknown): Date => {
      if (value instanceof admin.firestore.Timestamp) return value.toDate();
      return new Date(value as string | number | Date);
    };

    return CommunityMember.create({
      id: doc.id,
      communityId: data.communityId,
      userId: data.userId,
      role: data.role,
      status: data.status,
      joinedAt: toDate(data.joinedAt),
      updatedAt: toDate(data.updatedAt),
    });
  }
}
