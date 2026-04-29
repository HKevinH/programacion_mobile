import * as admin from "firebase-admin";
import {
  CourtAvailability,
  CourtAvailabilityDayRule,
} from "domain/entities/CourtAvailability";
import { CourtAvailabilityRepository } from "domain/repositories/CourtAvailabilityRepository";

export class FirestoreCourtAvailabilityRepository implements CourtAvailabilityRepository {
  private readonly collection: admin.firestore.CollectionReference;

  constructor(firestore: admin.firestore.Firestore) {
    this.collection = firestore.collection("court_availability");
  }

  async findByCourtId(courtId: string): Promise<CourtAvailability | null> {
    const doc = await this.collection.doc(courtId).get();
    if (!doc.exists) {
      return null;
    }
    const data = doc.data()!;
    const updatedAt =
      data.updatedAt instanceof admin.firestore.Timestamp
        ? data.updatedAt.toDate()
        : new Date(data.updatedAt);
    const weeklyRules = Array.isArray(data.weeklyRules)
      ? data.weeklyRules.map((rule) => ({
          dayOfWeek: Number(rule.dayOfWeek),
          isEnabled: Boolean(rule.isEnabled),
          windows: Array.isArray(rule.windows)
            ? rule.windows.map((window: { startTime: string; endTime: string }) => ({
                startTime: window.startTime,
                endTime: window.endTime,
              }))
            : [],
        }))
      : [];

    return CourtAvailability.create({
      courtId: String(data.courtId ?? courtId),
      slotDurationMinutes: Number(data.slotDurationMinutes),
      minReservationDurationMinutes: Number(data.minReservationDurationMinutes),
      minCancellationHoursBefore: Number(data.minCancellationHoursBefore ?? 24),
      timezone: String(data.timezone ?? "UTC"),
      weeklyRules: weeklyRules as CourtAvailabilityDayRule[],
      updatedAt,
    });
  }

  async save(config: CourtAvailability): Promise<void> {
    const data = config.toPrimitives();
    await this.collection.doc(config.courtId).set(
      {
        ...data,
        updatedAt: admin.firestore.Timestamp.fromDate(data.updatedAt),
      },
      { merge: true },
    );
  }
}
