import * as admin from "firebase-admin";
import { v4 as uuidv4 } from "uuid";
import { CommunityPost } from "domain/entities/CommunityPost";
import { CommunityPostRepository } from "domain/repositories/CommunityPostRepository";

export class FirestoreCommunityPostRepository implements CommunityPostRepository {
  private readonly collection: admin.firestore.CollectionReference;
  private readonly likesCollection: admin.firestore.CollectionReference;
  private readonly commentsCollection: admin.firestore.CollectionReference;

  constructor(firestore: admin.firestore.Firestore) {
    this.collection = firestore.collection("communityPosts");
    this.likesCollection = firestore.collection("communityPostLikes");
    this.commentsCollection = firestore.collection("communityPostComments");
  }

  async save(post: CommunityPost): Promise<void> {
    const data = post.toPrimitives();
    await this.collection.doc(post.id).set(
      {
        ...data,
        imageUrl: data.imageUrl ?? null,
        likesCount: 0,
        commentsCount: 0,
        createdAt: admin.firestore.Timestamp.fromDate(data.createdAt),
      },
      { merge: true },
    );
  }

  async findByCommunityId(communityId: string, limit: number = 50): Promise<CommunityPost[]> {
    const snapshot = await this.collection
      .where("communityId", "==", communityId)
      .get();
    const posts = snapshot.docs.map((doc) => this.toDomain(doc));
    posts.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
    return posts.slice(0, limit);
  }

  async findByCommunityIds(communityIds: string[], limit: number = 50): Promise<CommunityPost[]> {
    if (communityIds.length === 0) return [];

    const chunks: string[][] = [];
    for (let i = 0; i < communityIds.length; i += 30) {
      chunks.push(communityIds.slice(i, i + 30));
    }

    let allPosts: CommunityPost[] = [];
    for (const chunk of chunks) {
      const snapshot = await this.collection.where("communityId", "in", chunk).get();
      allPosts = allPosts.concat(snapshot.docs.map((doc) => this.toDomain(doc)));
    }

    allPosts.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
    return allPosts.slice(0, limit);
  }

  async findById(postId: string): Promise<CommunityPost | null> {
    const doc = await this.collection.doc(postId).get();
    if (!doc.exists) return null;
    return this.toDomain(doc);
  }

  async deletePost(postId: string): Promise<void> {
    const [likesSnap, commentsSnap] = await Promise.all([
      this.likesCollection.where("postId", "==", postId).get(),
      this.commentsCollection.where("postId", "==", postId).get(),
    ]);

    const batch = this.collection.firestore.batch();
    batch.delete(this.collection.doc(postId));
    likesSnap.docs.forEach((doc) => batch.delete(doc.ref));
    commentsSnap.docs.forEach((doc) => batch.delete(doc.ref));
    await batch.commit();
  }

  async toggleLike(postId: string, userId: string): Promise<{ liked: boolean; likesCount: number }> {
    const likeId = `${postId}_${userId}`;
    const likeDoc = await this.likesCollection.doc(likeId).get();
    const postRef = this.collection.doc(postId);

    if (likeDoc.exists) {
      await this.likesCollection.doc(likeId).delete();
      await postRef.update({ likesCount: admin.firestore.FieldValue.increment(-1) });
      const updated = await postRef.get();
      return { liked: false, likesCount: updated.data()?.likesCount ?? 0 };
    } else {
      await this.likesCollection.doc(likeId).set({ postId, userId, createdAt: new Date() });
      await postRef.update({ likesCount: admin.firestore.FieldValue.increment(1) });
      const updated = await postRef.get();
      return { liked: true, likesCount: updated.data()?.likesCount ?? 0 };
    }
  }

  async isLikedByUser(postId: string, userId: string): Promise<boolean> {
    const likeId = `${postId}_${userId}`;
    const doc = await this.likesCollection.doc(likeId).get();
    return doc.exists;
  }

  async getLikesAndCommentsCounts(postId: string): Promise<{ likesCount: number; commentsCount: number }> {
    const doc = await this.collection.doc(postId).get();
    return {
      likesCount: doc.data()?.likesCount ?? 0,
      commentsCount: doc.data()?.commentsCount ?? 0,
    };
  }

  async addComment(data: { postId: string; authorId: string; content: string }): Promise<string> {
    const id = uuidv4();
    const now = new Date();
    await this.commentsCollection.doc(id).set({
      id,
      postId: data.postId,
      authorId: data.authorId,
      content: data.content,
      createdAt: admin.firestore.Timestamp.fromDate(now),
    });
    await this.collection.doc(data.postId).update({
      commentsCount: admin.firestore.FieldValue.increment(1),
    });
    return id;
  }

  async getComments(postId: string): Promise<{ id: string; postId: string; authorId: string; content: string; createdAt: Date }[]> {
    const snapshot = await this.commentsCollection
      .where("postId", "==", postId)
      .get();

    const toDate = (v: unknown): Date => {
      if (v instanceof admin.firestore.Timestamp) return v.toDate();
      return new Date(v as string | number | Date);
    };

    return snapshot.docs
      .map((doc) => {
        const data = doc.data();
        return {
          id: doc.id,
          postId: data.postId,
          authorId: data.authorId,
          content: data.content,
          createdAt: toDate(data.createdAt),
        };
      })
      .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
  }

  async enrichPostsWithInteractions(
    posts: CommunityPost[],
    currentUserId: string,
  ): Promise<{ postId: string; likesCount: number; likedByMe: boolean; commentsCount: number }[]> {
    if (posts.length === 0) return [];

    const postIds = posts.map((p) => p.id);
    const postDocs = await Promise.all(postIds.map((id) => this.collection.doc(id).get()));
    const likedByMeDocs = await Promise.all(
      postIds.map((id) => this.likesCollection.doc(`${id}_${currentUserId}`).get()),
    );

    return postIds.map((postId, i) => ({
      postId,
      likesCount: postDocs[i].data()?.likesCount ?? 0,
      likedByMe: likedByMeDocs[i].exists,
      commentsCount: postDocs[i].data()?.commentsCount ?? 0,
    }));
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
      imageUrl: data.imageUrl ?? undefined,
      createdAt: toDate(data.createdAt),
    });
  }
}
