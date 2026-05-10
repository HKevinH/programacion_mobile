import * as admin from "firebase-admin";
import { CommunityPost } from "domain/entities/CommunityPost";
import { CommunityPostRepository } from "domain/repositories/CommunityPostRepository";

export class FirestoreCommunityPostRepository implements CommunityPostRepository {
  private readonly collection: admin.firestore.CollectionReference;

  constructor(firestore: admin.firestore.Firestore) {
    this.collection = firestore.collection("communityPosts");
  }

  async save(post: CommunityPost): Promise<void> {
    const data = post.toPrimitives();
    await this.collection.doc(post.id).set(
      {
        ...data,
        createdAt: admin.firestore.Timestamp.fromDate(data.createdAt),
      },
      { merge: true },
    );
  }

  async findByCommunityId(communityId: string, limit: number = 50): Promise<CommunityPost[]> {
    const snapshot = await this.collection
      .where("communityId", "==", communityId)
      .orderBy("createdAt", "desc")
      .limit(limit)
      .get();
    return snapshot.docs.map((doc) => this.toDomain(doc));
  }

  async findByCommunityIds(communityIds: string[], limit: number = 50): Promise<CommunityPost[]> {
    if (communityIds.length === 0) return [];

    // Firestore allows 'in' queries with up to 30 elements
    const chunks: string[][] = [];
    for (let i = 0; i < communityIds.length; i += 30) {
      chunks.push(communityIds.slice(i, i + 30));
    }

    let allPosts: CommunityPost[] = [];

    for (const chunk of chunks) {
      const snapshot = await this.collection
        .where("communityId", "in", chunk)
        .orderBy("createdAt", "desc")
        .limit(limit)
        .get();
      allPosts = allPosts.concat(snapshot.docs.map((doc) => this.toDomain(doc)));
    }

    // Sort globally and limit again
    allPosts.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
    return allPosts.slice(0, limit);
  }

  private toDomain(doc: admin.firestore.DocumentSnapshot): CommunityPost {
    const data = doc.data()!;

    const toDate = (value: unknown): Date => {
      if (value instanceof admin.firestore.Timestamp) return value.toDate();
      return new Date(value as string | number | Date);
    };

    return CommunityPost.create({
      id: doc.id,
      communityId: data.communityId,
      authorId: data.authorId,
      content: data.content,
      createdAt: toDate(data.createdAt),
    });
  }
}
