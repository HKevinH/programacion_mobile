import * as admin from "firebase-admin";
import {
  CourtReviewRepository,
  CourtReviewSignal,
} from "domain/repositories/CourtReviewRepository";
import {
  CourtReviewRecord,
  CourtReviewWriteRepository,
  CreateCourtReviewInput,
} from "domain/repositories/CourtReviewWriteRepository";

export class FirestoreCourtReviewRepository
  implements CourtReviewRepository, CourtReviewWriteRepository
{
  private readonly courts: admin.firestore.CollectionReference;
  private readonly firestore: admin.firestore.Firestore;

  constructor(firestore: admin.firestore.Firestore) {
    this.firestore = firestore;
    this.courts = firestore.collection("courts");
  }

  async findSignalsByCourtIds(courtIds: string[]): Promise<Map<string, CourtReviewSignal>> {
    const uniqueCourtIds = [...new Set(courtIds.filter((id) => id.trim().length > 0))];
    const entries = await Promise.all(uniqueCourtIds.map((courtId) => this.readSignal(courtId)));
    return new Map(entries.map((signal) => [signal.courtId, signal]));
  }

  async findByCourtId(courtId: string, limit = 20): Promise<CourtReviewRecord[]> {
    const snapshots = await this.courts
      .doc(courtId)
      .collection("reviews")
      .orderBy("createdAt", "desc")
      .limit(Math.min(limit, 50))
      .get()
      .catch(() => null);

    if (!snapshots || snapshots.empty) {
      return [];
    }

    return snapshots.docs.map((doc) => this.toReviewRecord(doc));
  }

  async createOrUpdate(input: CreateCourtReviewInput): Promise<CourtReviewRecord> {
    const now = new Date();
    const reviewRef = this.courts
      .doc(input.courtId)
      .collection("reviews")
      .doc(input.reservationId);

    const payload = {
      reservationId: input.reservationId,
      courtId: input.courtId,
      athleteId: input.athleteId,
      rating: input.rating,
      comment: input.comment,
      createdAt: admin.firestore.Timestamp.fromDate(now),
      updatedAt: admin.firestore.Timestamp.fromDate(now),
    };

    const existing = await reviewRef.get();
    if (existing.exists) {
      await reviewRef.update({
        rating: input.rating,
        comment: input.comment,
        updatedAt: admin.firestore.Timestamp.fromDate(now),
      });
    } else {
      await reviewRef.set(payload);
    }

    const saved = await reviewRef.get();
    return this.toReviewRecord(saved);
  }

  async findByReservationId(reservationId: string): Promise<CourtReviewRecord | null> {
    const snapshots = await this.firestore
      .collectionGroup("reviews")
      .where("reservationId", "==", reservationId)
      .limit(1)
      .get()
      .catch(() => null);

    if (!snapshots || snapshots.empty) {
      return null;
    }

    return this.toReviewRecord(snapshots.docs[0]);
  }

  async findByReservationAndCourt(
    reservationId: string,
    courtId: string,
  ): Promise<CourtReviewRecord | null> {
    const doc = await this.courts
      .doc(courtId)
      .collection("reviews")
      .doc(reservationId)
      .get()
      .catch(() => null);

    if (!doc || !doc.exists) {
      return null;
    }

    return this.toReviewRecord(doc);
  }

  private async readSignal(courtId: string): Promise<CourtReviewSignal> {
    const courtRef = this.courts.doc(courtId);
    const [courtDoc, reviewSnapshot] = await Promise.all([
      courtRef.get(),
      courtRef
        .collection("reviews")
        .orderBy("createdAt", "desc")
        .limit(20)
        .get()
        .catch(() => null),
    ]);

    const ratings: number[] = [];
    const comments: string[] = [];

    if (reviewSnapshot) {
      for (const doc of reviewSnapshot.docs) {
        const data = doc.data();
        const rating = this.parseRating(data);
        if (rating !== null) {
          ratings.push(rating);
        }

        const comment = this.parseComment(data);
        if (comment) {
          comments.push(comment);
        }
      }
    }

    const data = courtDoc.data();
    const fallbackAverage = data ? this.parseNumeric(data.ratingAverage ?? data.averageRating) : null;
    const fallbackCount = data ? this.parseNumeric(data.reviewCount ?? data.reviewsCount) : null;

    const averageRating =
      ratings.length > 0
        ? Number((ratings.reduce((sum, value) => sum + value, 0) / ratings.length).toFixed(2))
        : fallbackAverage;

    const reviewCount = ratings.length > 0 ? ratings.length : Math.max(0, Math.floor(fallbackCount ?? 0));

    return {
      courtId,
      averageRating,
      reviewCount,
      sampleComments: comments.slice(0, 5),
    };
  }

  private parseRating(data: admin.firestore.DocumentData): number | null {
    const raw =
      data.rating ??
      data.score ??
      data.stars ??
      data.calificacion ??
      data.calificación;
    const value = this.parseNumeric(raw);
    if (value === null) {
      return null;
    }
    if (value <= 0) {
      return null;
    }
    return Math.min(5, value);
  }

  private parseComment(data: admin.firestore.DocumentData): string | null {
    const raw =
      data.comment ??
      data.text ??
      data.review ??
      data.reviewText ??
      data.reseña ??
      data.resena;

    if (typeof raw !== "string") {
      return null;
    }

    const sanitized = raw.trim().replace(/\s+/g, " ");
    return sanitized.length > 0 ? sanitized : null;
  }

  private parseNumeric(raw: unknown): number | null {
    if (typeof raw === "number" && Number.isFinite(raw)) {
      return raw;
    }
    if (typeof raw === "string" && raw.trim().length > 0) {
      const parsed = Number(raw);
      return Number.isFinite(parsed) ? parsed : null;
    }
    return null;
  }

  private toReviewRecord(doc: admin.firestore.DocumentSnapshot): CourtReviewRecord {
    const data = doc.data() ?? {};
    const createdAt =
      data.createdAt instanceof admin.firestore.Timestamp
        ? data.createdAt.toDate()
        : new Date(data.createdAt ?? Date.now());
    const updatedAt =
      data.updatedAt instanceof admin.firestore.Timestamp
        ? data.updatedAt.toDate()
        : new Date(data.updatedAt ?? Date.now());

    return {
      id: doc.id,
      reservationId: String(data.reservationId ?? doc.id),
      courtId: String(data.courtId ?? ""),
      athleteId: String(data.athleteId ?? ""),
      rating: Number(data.rating ?? 0),
      comment: typeof data.comment === "string" ? data.comment : null,
      createdAt,
      updatedAt,
    };
  }
}
