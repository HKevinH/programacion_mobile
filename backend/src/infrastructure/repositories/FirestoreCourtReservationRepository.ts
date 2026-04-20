import * as admin from "firebase-admin";
import {
  CourtReservation,
  CourtReservationStatus,
} from "domain/entities/CourtReservation";
import { CourtReservationEvent } from "domain/entities/CourtReservationEvent";
import { CourtReservationRepository } from "domain/repositories/CourtReservationRepository";

export class FirestoreCourtReservationRepository implements CourtReservationRepository {
  private readonly reservationsCollection: admin.firestore.CollectionReference;
  private readonly eventsCollection: admin.firestore.CollectionReference;

  constructor(firestore: admin.firestore.Firestore) {
    this.reservationsCollection = firestore.collection("court_reservations");
    this.eventsCollection = firestore.collection("court_reservation_events");
  }

  async save(reservation: CourtReservation): Promise<void> {
    const data = reservation.toPrimitives();
    await this.reservationsCollection.doc(reservation.id).set(this.toStorage(data), { merge: true });
  }

  async update(reservation: CourtReservation): Promise<void> {
    const data = reservation.toPrimitives();
    await this.reservationsCollection.doc(reservation.id).update(this.toStorage(data));
  }

  async findById(id: string): Promise<CourtReservation | null> {
    const doc = await this.reservationsCollection.doc(id).get();
    if (!doc.exists) {
      return null;
    }
    return this.toDomain(doc.id, doc.data()!);
  }

  async findByCourtAndRange(
    courtId: string,
    startAt: Date,
    endAt: Date,
    statuses: CourtReservationStatus[] = [CourtReservationStatus.CONFIRMED],
  ): Promise<CourtReservation[]> {
    const normalizedStatuses = Array.from(new Set(statuses)).slice(0, 10);
    if (normalizedStatuses.length === 0) {
      return [];
    }

    const rangeStartMs = startAt.getTime();
    const queryStart = new Date(startAt);
    queryStart.setUTCHours(0, 0, 0, 0);
    const queryStartTs = admin.firestore.Timestamp.fromDate(queryStart);
    const endTs = admin.firestore.Timestamp.fromDate(endAt);
    let query: admin.firestore.Query = this.reservationsCollection
      .where("courtId", "==", courtId)
      .where("startAt", ">=", queryStartTs)
      .where("startAt", "<", endTs);

    if (normalizedStatuses.length === 1) {
      query = query.where("status", "==", normalizedStatuses[0]);
    } else {
      query = query.where("status", "in", normalizedStatuses);
    }

    const snapshot = await query.get();

    return snapshot.docs
      .map((doc) => this.toDomain(doc.id, doc.data()))
      .filter((reservation) => reservation.endAt.getTime() > rangeStartMs);
  }

  async findByCourtAndDate(courtId: string, date: Date): Promise<CourtReservation[]> {
    const dayStart = new Date(date);
    dayStart.setUTCHours(0, 0, 0, 0);
    const dayEnd = new Date(date);
    dayEnd.setUTCHours(23, 59, 59, 999);
    return this.findByCourtAndRange(courtId, dayStart, dayEnd, [CourtReservationStatus.CONFIRMED]);
  }

  async findByCourtAndPeriod(courtId: string, from: Date, to: Date): Promise<CourtReservation[]> {
    return this.findByCourtAndRange(
      courtId,
      from,
      to,
      [CourtReservationStatus.CONFIRMED, CourtReservationStatus.CANCELLED],
    );
  }

  async findByAthleteId(
    athleteId: string,
    statuses: CourtReservationStatus[] = [
      CourtReservationStatus.PENDING,
      CourtReservationStatus.CONFIRMED,
      CourtReservationStatus.CANCELLED,
      CourtReservationStatus.EXPIRED,
    ],
  ): Promise<CourtReservation[]> {
    const normalizedStatuses = Array.from(new Set(statuses)).slice(0, 10);
    if (normalizedStatuses.length === 0) {
      return [];
    }

    let query: admin.firestore.Query = this.reservationsCollection.where("athleteId", "==", athleteId);

    if (normalizedStatuses.length === 1) {
      query = query.where("status", "==", normalizedStatuses[0]);
    } else {
      query = query.where("status", "in", normalizedStatuses);
    }

    const snapshot = await query.get();

    return snapshot.docs
      .map((doc) => this.toDomain(doc.id, doc.data()))
      .sort((a, b) => b.startAt.getTime() - a.startAt.getTime());
  }

  async saveEvent(event: CourtReservationEvent): Promise<void> {
    const data = event.toPrimitives();
    await this.eventsCollection.doc(data.id).set({
      ...data,
      timestamp: admin.firestore.Timestamp.fromDate(data.timestamp),
    });
  }

  private toStorage(data: ReturnType<CourtReservation["toPrimitives"]>) {
    return {
      ...data,
      startAt: admin.firestore.Timestamp.fromDate(data.startAt),
      endAt: admin.firestore.Timestamp.fromDate(data.endAt),
      createdAt: admin.firestore.Timestamp.fromDate(data.createdAt),
      updatedAt: admin.firestore.Timestamp.fromDate(data.updatedAt),
      cancelledAt: data.cancelledAt
        ? admin.firestore.Timestamp.fromDate(data.cancelledAt)
        : null,
    };
  }

  private toDomain(id: string, data: admin.firestore.DocumentData): CourtReservation {
    const toDate = (value: unknown): Date => {
      if (value instanceof admin.firestore.Timestamp) {
        return value.toDate();
      }
      return new Date(String(value));
    };

    return CourtReservation.create({
      id,
      courtId: String(data.courtId),
      athleteId: String(data.athleteId),
      startAt: toDate(data.startAt),
      endAt: toDate(data.endAt),
      status: data.status as CourtReservationStatus,
      createdAt: toDate(data.createdAt),
      updatedAt: toDate(data.updatedAt),
      cancelledAt: data.cancelledAt ? toDate(data.cancelledAt) : null,
    });
  }
}
