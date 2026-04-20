export interface CourtAvailabilityWindow {
  readonly startTime: string;
  readonly endTime: string;
}

export interface CourtAvailabilityDayRule {
  readonly dayOfWeek: number;
  readonly windows: CourtAvailabilityWindow[];
  readonly isEnabled: boolean;
}

export interface CourtAvailabilityProps {
  readonly courtId: string;
  readonly slotDurationMinutes: number;
  readonly minReservationDurationMinutes: number;
  readonly timezone: string;
  readonly weeklyRules: CourtAvailabilityDayRule[];
  readonly minCancellationHoursBefore?: number;
  readonly updatedAt?: Date;
}

export class CourtAvailability {
  private readonly _courtId: string;
  private readonly _slotDurationMinutes: number;
  private readonly _minReservationDurationMinutes: number;
  private readonly _timezone: string;
  private readonly _weeklyRules: CourtAvailabilityDayRule[];
  private readonly _minCancellationHoursBefore: number;
  private readonly _updatedAt: Date;

  private constructor(props: {
    courtId: string;
    slotDurationMinutes: number;
    minReservationDurationMinutes: number;
    timezone: string;
    minCancellationHoursBefore: number;
    weeklyRules: CourtAvailabilityDayRule[];
    updatedAt: Date;
  }) {
    this._courtId = props.courtId;
    this._slotDurationMinutes = props.slotDurationMinutes;
    this._minReservationDurationMinutes = props.minReservationDurationMinutes;
    this._timezone = props.timezone;
    this._minCancellationHoursBefore = props.minCancellationHoursBefore;
    this._weeklyRules = props.weeklyRules;
    this._updatedAt = props.updatedAt;
  }

  static create(props: CourtAvailabilityProps): CourtAvailability {
    if (!props.courtId?.trim()) {
      throw new Error("Court ID is required");
    }
    if (!Number.isInteger(props.slotDurationMinutes) || props.slotDurationMinutes < 30) {
      throw new Error("Slot duration must be >= 30 minutes");
    }
    if (
      !Number.isInteger(props.minReservationDurationMinutes) ||
      props.minReservationDurationMinutes < props.slotDurationMinutes
    ) {
      throw new Error("Min reservation duration must be >= slot duration");
    }
    if (props.minReservationDurationMinutes % props.slotDurationMinutes !== 0) {
      throw new Error("Min reservation duration must be a multiple of slot duration");
    }
    if (!props.timezone?.trim()) {
      throw new Error("Timezone is required");
    }

    const weeklyRules = props.weeklyRules.map((rule) => ({
      dayOfWeek: rule.dayOfWeek,
      isEnabled: Boolean(rule.isEnabled),
      windows: (rule.windows ?? []).map((window) => ({
        startTime: window.startTime,
        endTime: window.endTime,
      })),
    }));

    if (weeklyRules.length !== 7) {
      throw new Error("Weekly rules must contain exactly 7 days");
    }

    for (const rule of weeklyRules) {
      if (!Number.isInteger(rule.dayOfWeek) || rule.dayOfWeek < 0 || rule.dayOfWeek > 6) {
        throw new Error("dayOfWeek must be between 0 and 6");
      }
      for (const window of rule.windows) {
        CourtAvailability.validateTime(window.startTime);
        CourtAvailability.validateTime(window.endTime);
        if (window.startTime >= window.endTime) {
          throw new Error("Availability window startTime must be before endTime");
        }
      }
    }

    const uniqueDays = new Set(weeklyRules.map((rule) => rule.dayOfWeek));
    if (uniqueDays.size !== 7) {
      throw new Error("Weekly rules must have one rule per day of week");
    }

    return new CourtAvailability({
      courtId: props.courtId.trim(),
      slotDurationMinutes: props.slotDurationMinutes,
      minReservationDurationMinutes: props.minReservationDurationMinutes,
      timezone: props.timezone.trim(),
      minCancellationHoursBefore: props.minCancellationHoursBefore ?? 24,
      weeklyRules: weeklyRules.sort((a, b) => a.dayOfWeek - b.dayOfWeek),
      updatedAt: props.updatedAt ?? new Date(),
    });
  }

  static createDisabledDefault(courtId: string): CourtAvailability {
    return CourtAvailability.create({
      courtId,
      slotDurationMinutes: 60,
      minReservationDurationMinutes: 60,
      minCancellationHoursBefore: 24,
      timezone: "America/Bogota",
      weeklyRules: Array.from({ length: 7 }, (_, dayOfWeek) => ({
        dayOfWeek,
        isEnabled: false,
        windows: [],
      })),
    });
  }

  private static validateTime(value: string): void {
    if (!/^\d{2}:\d{2}$/.test(value)) {
      throw new Error("Time must be in HH:mm format");
    }
    const [hours, minutes] = value.split(":").map(Number);
    if (hours < 0 || hours > 23 || minutes < 0 || minutes > 59) {
      throw new Error("Invalid HH:mm time");
    }
  }

  get courtId(): string {
    return this._courtId;
  }

  get slotDurationMinutes(): number {
    return this._slotDurationMinutes;
  }

  get minReservationDurationMinutes(): number {
    return this._minReservationDurationMinutes;
  }

  get timezone(): string {
    return this._timezone;
  }

  get weeklyRules(): CourtAvailabilityDayRule[] {
    return this._weeklyRules;
  }

  get minCancellationHoursBefore(): number {
    return this._minCancellationHoursBefore;
  }

  get updatedAt(): Date {
    return this._updatedAt;
  }

  toPrimitives() {
    return {
      courtId: this._courtId,
      slotDurationMinutes: this._slotDurationMinutes,
      minReservationDurationMinutes: this._minReservationDurationMinutes,
      minCancellationHoursBefore: this._minCancellationHoursBefore,
      timezone: this._timezone,
      weeklyRules: this._weeklyRules,
      updatedAt: this._updatedAt,
    };
  }
}
