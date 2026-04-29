import { v4 as uuidv4 } from "uuid";

export type ReservationEventType = "created" | "confirmed" | "cancelled" | "rejected";
export type ReservationEventActorType = "athlete" | "landlord" | "system";

export interface CourtReservationEventProps {
  id?: string;
  reservationId: string;
  courtId: string;
  eventType: ReservationEventType;
  actorType: ReservationEventActorType;
  actorId: string;
  timestamp?: Date;
  metadata?: Record<string, unknown>;
}

export class CourtReservationEvent {
  private readonly _id: string;
  private readonly _reservationId: string;
  private readonly _courtId: string;
  private readonly _eventType: ReservationEventType;
  private readonly _actorType: ReservationEventActorType;
  private readonly _actorId: string;
  private readonly _timestamp: Date;
  private readonly _metadata: Record<string, unknown>;

  private constructor(props: {
    id: string;
    reservationId: string;
    courtId: string;
    eventType: ReservationEventType;
    actorType: ReservationEventActorType;
    actorId: string;
    timestamp: Date;
    metadata: Record<string, unknown>;
  }) {
    this._id = props.id;
    this._reservationId = props.reservationId;
    this._courtId = props.courtId;
    this._eventType = props.eventType;
    this._actorType = props.actorType;
    this._actorId = props.actorId;
    this._timestamp = props.timestamp;
    this._metadata = props.metadata;
  }

  static create(props: CourtReservationEventProps): CourtReservationEvent {
    if (!props.reservationId?.trim()) {
      throw new Error("reservationId is required");
    }
    if (!props.courtId?.trim()) {
      throw new Error("courtId is required");
    }
    if (!props.actorId?.trim()) {
      throw new Error("actorId is required");
    }
    return new CourtReservationEvent({
      id: props.id ?? uuidv4(),
      reservationId: props.reservationId.trim(),
      courtId: props.courtId.trim(),
      eventType: props.eventType,
      actorType: props.actorType,
      actorId: props.actorId.trim(),
      timestamp: props.timestamp ?? new Date(),
      metadata: props.metadata ?? {},
    });
  }

  toPrimitives() {
    return {
      id: this._id,
      reservationId: this._reservationId,
      courtId: this._courtId,
      eventType: this._eventType,
      actorType: this._actorType,
      actorId: this._actorId,
      timestamp: this._timestamp,
      metadata: this._metadata,
    };
  }
}
