import { v4 as uuidv4 } from "uuid";

export enum CourtReservationStatus {
  PENDING = "pending",
  CONFIRMED = "confirmed",
  CANCELLED = "cancelled",
  REJECTED = "rejected",
  EXPIRED = "expired",
}

export interface CourtReservationProps {
  id?: string;
  courtId: string;
  athleteId: string;
  startAt: Date;
  endAt: Date;
  status?: CourtReservationStatus;
  createdAt?: Date;
  updatedAt?: Date;
  cancelledAt?: Date | null;
}

export class CourtReservation {
  private readonly _id: string;
  private readonly _courtId: string;
  private readonly _athleteId: string;
  private readonly _startAt: Date;
  private readonly _endAt: Date;
  private _status: CourtReservationStatus;
  private readonly _createdAt: Date;
  private _updatedAt: Date;
  private _cancelledAt: Date | null;

  private constructor(props: {
    id: string;
    courtId: string;
    athleteId: string;
    startAt: Date;
    endAt: Date;
    status: CourtReservationStatus;
    createdAt: Date;
    updatedAt: Date;
    cancelledAt: Date | null;
  }) {
    this._id = props.id;
    this._courtId = props.courtId;
    this._athleteId = props.athleteId;
    this._startAt = props.startAt;
    this._endAt = props.endAt;
    this._status = props.status;
    this._createdAt = props.createdAt;
    this._updatedAt = props.updatedAt;
    this._cancelledAt = props.cancelledAt;
  }

  static create(props: CourtReservationProps): CourtReservation {
    if (!props.courtId?.trim()) {
      throw new Error("Court ID is required");
    }
    if (!props.athleteId?.trim()) {
      throw new Error("Athlete ID is required");
    }
    const startAt = props.startAt instanceof Date ? props.startAt : new Date(props.startAt);
    const endAt = props.endAt instanceof Date ? props.endAt : new Date(props.endAt);
    if (Number.isNaN(startAt.getTime()) || Number.isNaN(endAt.getTime())) {
      throw new Error("Reservation dates are invalid");
    }
    if (startAt >= endAt) {
      throw new Error("Reservation startAt must be before endAt");
    }

    const now = new Date();
    return new CourtReservation({
      id: props.id ?? uuidv4(),
      courtId: props.courtId.trim(),
      athleteId: props.athleteId.trim(),
      startAt,
      endAt,
      status: props.status ?? CourtReservationStatus.PENDING,
      createdAt: props.createdAt ?? now,
      updatedAt: props.updatedAt ?? now,
      cancelledAt: props.cancelledAt ?? null,
    });
  }

  get id(): string {
    return this._id;
  }

  get courtId(): string {
    return this._courtId;
  }

  get athleteId(): string {
    return this._athleteId;
  }

  get startAt(): Date {
    return this._startAt;
  }

  get endAt(): Date {
    return this._endAt;
  }

  get status(): CourtReservationStatus {
    return this._status;
  }

  get createdAt(): Date {
    return this._createdAt;
  }

  get updatedAt(): Date {
    return this._updatedAt;
  }

  get cancelledAt(): Date | null {
    return this._cancelledAt;
  }

  cancel(): void {
    if (this._status === CourtReservationStatus.CANCELLED) {
      return;
    }
    this._status = CourtReservationStatus.CANCELLED;
    this._cancelledAt = new Date();
    this._updatedAt = new Date();
  }

  confirm(): void {
    if (this._status === CourtReservationStatus.CONFIRMED) {
      return;
    }
    this._status = CourtReservationStatus.CONFIRMED;
    this._updatedAt = new Date();
  }

  reject(): void {
    if (this._status === CourtReservationStatus.REJECTED) {
      return;
    }
    this._status = CourtReservationStatus.REJECTED;
    this._updatedAt = new Date();
  }

  toPrimitives() {
    return {
      id: this._id,
      courtId: this._courtId,
      athleteId: this._athleteId,
      startAt: this._startAt,
      endAt: this._endAt,
      status: this._status,
      createdAt: this._createdAt,
      updatedAt: this._updatedAt,
      cancelledAt: this._cancelledAt,
    };
  }
}
