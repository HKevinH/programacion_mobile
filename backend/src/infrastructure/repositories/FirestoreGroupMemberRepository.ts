import * as admin from "firebase-admin";
import { GroupMember } from "domain/entities/GroupMember";
import { GroupMemberRepository } from "domain/repositories/GroupMemberRepository";

export class FirestoreGroupMemberRepository implements GroupMemberRepository {
  private readonly collection: admin.firestore.CollectionReference;

  constructor(firestore: admin.firestore.Firestore) {
    this.collection = firestore.collection("groupMembers");
  }

  async save(member: GroupMember): Promise<void> {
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

  async update(member: GroupMember): Promise<void> {
    await this.save(member);
  }

  async findByGroupId(groupId: string): Promise<GroupMember[]> {
    const snapshot = await this.collection
      .where("groupId", "==", groupId)
      .orderBy("joinedAt", "asc")
      .get();
    return snapshot.docs.map((doc) => this.toDomain(doc));
  }

  async findByGroupIdAndUserId(groupId: string, userId: string): Promise<GroupMember | null> {
    const snapshot = await this.collection
      .where("groupId", "==", groupId)
      .where("userId", "==", userId)
      .limit(1)
      .get();
    if (snapshot.empty) return null;
    return this.toDomain(snapshot.docs[0]);
  }

  async findByUserId(userId: string, limit: number, cursor?: string): Promise<GroupMember[]> {
    let query: admin.firestore.Query = this.collection
      .where("userId", "==", userId)
      .orderBy("updatedAt", "desc")
      .limit(limit);

    if (cursor) {
      const parsedCursor = new Date(cursor);
      if (!Number.isNaN(parsedCursor.getTime())) {
        query = query.startAfter(admin.firestore.Timestamp.fromDate(parsedCursor));
      }
    }

    const snapshot = await query.get();
    return snapshot.docs.map((doc) => this.toDomain(doc));
  }

  async countByGroupId(groupId: string): Promise<number> {
    const snapshot = await this.collection.where("groupId", "==", groupId).get();
    return snapshot.size;
  }

  async deleteByGroupIdAndUserId(groupId: string, userId: string): Promise<void> {
    const snapshot = await this.collection
      .where("groupId", "==", groupId)
      .where("userId", "==", userId)
      .get();

    if (snapshot.empty) return;

    const batch = this.collection.firestore.batch();
    snapshot.docs.forEach((doc) => batch.delete(doc.ref));
    await batch.commit();
  }

  private toDomain(doc: admin.firestore.DocumentSnapshot): GroupMember {
    const data = doc.data()!;

    const toDate = (value: unknown): Date => {
      if (value instanceof admin.firestore.Timestamp) return value.toDate();
      return new Date(value as string | number | Date);
    };

    return GroupMember.create({
      id: doc.id,
      groupId: data.groupId,
      userId: data.userId,
      role: data.role,
      attendanceStatus: data.attendanceStatus,
      joinedAt: toDate(data.joinedAt),
      updatedAt: toDate(data.updatedAt),
    });
  }
}
