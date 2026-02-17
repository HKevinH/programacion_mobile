import * as admin from "firebase-admin";
import {
  PushDeviceToken,
  PushTokenRepository,
  RegisterPushTokenInput,
} from "application/ports/PushTokenRepository";

export class FirestorePushTokenRepository implements PushTokenRepository {
  private readonly collection: admin.firestore.CollectionReference;

  constructor(firestore: admin.firestore.Firestore) {
    this.collection = firestore.collection("push_tokens");
  }

  async upsert(input: RegisterPushTokenInput): Promise<void> {
    const now = new Date();
    const platform = input.platform ?? "unknown";

    const existing = await this.collection
      .where("token", "==", input.token)
      .where("userId", "==", input.userId)
      .limit(1)
      .get();

    if (!existing.empty) {
      await existing.docs[0].ref.set(
        {
          platform,
          deviceId: input.deviceId ?? null,
          enabled: true,
          updatedAt: admin.firestore.Timestamp.fromDate(now),
          lastSeenAt: admin.firestore.Timestamp.fromDate(now),
        },
        { merge: true },
      );
      return;
    }

    await this.collection.add({
      token: input.token,
      userId: input.userId,
      platform,
      deviceId: input.deviceId ?? null,
      enabled: true,
      createdAt: admin.firestore.Timestamp.fromDate(now),
      updatedAt: admin.firestore.Timestamp.fromDate(now),
      lastSeenAt: admin.firestore.Timestamp.fromDate(now),
    });
  }

  async removeByToken(userId: string, token: string): Promise<void> {
    const snapshot = await this.collection
      .where("userId", "==", userId)
      .where("token", "==", token)
      .get();

    if (snapshot.empty) return;

    const batch = this.collection.firestore.batch();
    for (const doc of snapshot.docs) {
      batch.delete(doc.ref);
    }
    await batch.commit();
  }

  async removeManyByToken(userId: string, tokens: string[]): Promise<void> {
    if (tokens.length === 0) return;

    const uniqueTokens = Array.from(new Set(tokens));
    const batch = this.collection.firestore.batch();

    for (const token of uniqueTokens) {
      const snapshot = await this.collection
        .where("userId", "==", userId)
        .where("token", "==", token)
        .get();

      for (const doc of snapshot.docs) {
        batch.delete(doc.ref);
      }
    }

    await batch.commit();
  }

  async findEnabledByUserId(userId: string): Promise<PushDeviceToken[]> {
    const snapshot = await this.collection
      .where("userId", "==", userId)
      .where("enabled", "==", true)
      .get();

    return snapshot.docs.map((doc) => {
      const data = doc.data();
      return {
        token: data.token,
        userId: data.userId,
        platform: data.platform ?? "unknown",
        deviceId: data.deviceId ?? undefined,
        enabled: data.enabled ?? true,
        createdAt: this.toDate(data.createdAt),
        updatedAt: this.toDate(data.updatedAt),
        lastSeenAt: this.toDate(data.lastSeenAt),
      };
    });
  }

  private toDate(value: unknown): Date {
    if (value instanceof admin.firestore.Timestamp) {
      return value.toDate();
    }

    if (value instanceof Date) {
      return value;
    }

    return new Date();
  }
}
