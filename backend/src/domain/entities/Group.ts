import { v4 as uuidv4 } from "uuid";

export interface GroupProps {
  id?: string;
  name: string;
  description?: string | null;
  sportId: string;
  eventDateTime: Date;
  courtReservationId?: string | null;
  createdBy: string;
  isActive?: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

export class Group {
  private readonly _id: string;
  private _name: string;
  private _description: string | null;
  private _sportId: string;
  private _eventDateTime: Date;
  private _courtReservationId: string | null;
  private readonly _createdBy: string;
  private _isActive: boolean;
  private readonly _createdAt: Date;
  private _updatedAt: Date;

  private constructor(props: {
    id: string;
    name: string;
    description: string | null;
    sportId: string;
    eventDateTime: Date;
    courtReservationId: string | null;
    createdBy: string;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
  }) {
    this._id = props.id;
    this._name = props.name;
    this._description = props.description;
    this._sportId = props.sportId;
    this._eventDateTime = props.eventDateTime;
    this._courtReservationId = props.courtReservationId;
    this._createdBy = props.createdBy;
    this._isActive = props.isActive;
    this._createdAt = props.createdAt;
    this._updatedAt = props.updatedAt;
  }

  static create(props: GroupProps): Group {
    if (!props.name || props.name.trim().length < 2) {
      throw new Error("Group name must have at least 2 characters");
    }
    if (!props.sportId || props.sportId.trim().length === 0) {
      throw new Error("Sport ID is required");
    }
    if (!props.createdBy || props.createdBy.trim().length === 0) {
      throw new Error("Creator user ID is required");
    }

    const eventDateTime =
      props.eventDateTime instanceof Date
        ? props.eventDateTime
        : new Date(props.eventDateTime);
    if (Number.isNaN(eventDateTime.getTime())) {
      throw new Error("Event date is invalid");
    }

    const now = new Date();
    return new Group({
      id: props.id ?? uuidv4(),
      name: props.name.trim(),
      description: props.description?.trim() || null,
      sportId: props.sportId.trim(),
      eventDateTime,
      courtReservationId: props.courtReservationId?.trim() || null,
      createdBy: props.createdBy.trim(),
      isActive: props.isActive ?? true,
      createdAt: props.createdAt ?? now,
      updatedAt: props.updatedAt ?? now,
    });
  }

  get id(): string {
    return this._id;
  }

  get name(): string {
    return this._name;
  }

  get description(): string | null {
    return this._description;
  }

  get sportId(): string {
    return this._sportId;
  }

  get eventDateTime(): Date {
    return this._eventDateTime;
  }

  get courtReservationId(): string | null {
    return this._courtReservationId;
  }

  get createdBy(): string {
    return this._createdBy;
  }

  get isActive(): boolean {
    return this._isActive;
  }

  get createdAt(): Date {
    return this._createdAt;
  }

  get updatedAt(): Date {
    return this._updatedAt;
  }

  updateStructure(input: {
    name?: string;
    description?: string | null;
    sportId?: string;
    eventDateTime?: Date;
  }): void {
    if (input.name !== undefined) {
      if (!input.name.trim() || input.name.trim().length < 2) {
        throw new Error("Group name must have at least 2 characters");
      }
      this._name = input.name.trim();
    }

    if (input.description !== undefined) {
      this._description = input.description?.trim() || null;
    }

    if (input.sportId !== undefined) {
      if (!input.sportId.trim()) {
        throw new Error("Sport ID is required");
      }
      this._sportId = input.sportId.trim();
    }

    if (input.eventDateTime !== undefined) {
      const parsed =
        input.eventDateTime instanceof Date
          ? input.eventDateTime
          : new Date(input.eventDateTime);
      if (Number.isNaN(parsed.getTime())) {
        throw new Error("Event date is invalid");
      }
      this._eventDateTime = parsed;
    }

    this._updatedAt = new Date();
  }

  setReservation(courtReservationId: string | null): void {
    this._courtReservationId = courtReservationId?.trim() || null;
    this._updatedAt = new Date();
  }

  deactivate(): void {
    this._isActive = false;
    this._updatedAt = new Date();
  }

  toPrimitives() {
    return {
      id: this._id,
      name: this._name,
      description: this._description,
      sportId: this._sportId,
      eventDateTime: this._eventDateTime,
      courtReservationId: this._courtReservationId,
      createdBy: this._createdBy,
      isActive: this._isActive,
      createdAt: this._createdAt,
      updatedAt: this._updatedAt,
    };
  }
}
