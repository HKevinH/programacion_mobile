import { CourtAvailability } from "domain/entities/CourtAvailability";
import { CourtReservation } from "domain/entities/CourtReservation";
import { CourtAvailabilitySlotStatus } from "application/dto/CourtDTO";

export interface GeneratedSlot {
  startAt: Date;
  endAt: Date;
  status: CourtAvailabilitySlotStatus;
}

function toMinutes(value: string): number {
  const [hours, minutes] = value.split(":").map(Number);
  return hours * 60 + minutes;
}

function buildDateAtMinutes(baseDate: Date, minutesFromStartOfDay: number): Date {
  const date = new Date(baseDate);
  date.setHours(0, 0, 0, 0);
  date.setMinutes(minutesFromStartOfDay, 0, 0);
  return date;
}

export function generateDailySlots(params: {
  date: Date;
  config: CourtAvailability;
  confirmedReservations: CourtReservation[];
}): GeneratedSlot[] {
  const { date, config, confirmedReservations } = params;
  const dayOfWeek = date.getDay();
  const dayRule = config.weeklyRules.find((rule) => rule.dayOfWeek === dayOfWeek);
  const now = new Date();

  const startHour = 6;
  const endHour = 23;
  const slotMinutes = config.slotDurationMinutes;
  const slots: GeneratedSlot[] = [];

  for (
    let current = startHour * 60;
    current + slotMinutes <= endHour * 60;
    current += slotMinutes
  ) {
    const startAt = buildDateAtMinutes(date, current);
    const endAt = buildDateAtMinutes(date, current + slotMinutes);

    const isConfigured = Boolean(
      dayRule?.isEnabled &&
        dayRule.windows.some((window) => {
          const windowStart = toMinutes(window.startTime);
          const windowEnd = toMinutes(window.endTime);
          return current >= windowStart && current + slotMinutes <= windowEnd;
        }),
    );

    if (startAt.getTime() < now.getTime()) {
      slots.push({ startAt, endAt, status: "DISABLED" });
      continue;
    }

    if (!isConfigured) {
      slots.push({ startAt, endAt, status: "DISABLED" });
      continue;
    }

    const isOccupied = confirmedReservations.some(
      (reservation) =>
        reservation.startAt.getTime() < endAt.getTime() &&
        reservation.endAt.getTime() > startAt.getTime(),
    );

    slots.push({
      startAt,
      endAt,
      status: isOccupied ? "OCCUPIED" : "AVAILABLE",
    });
  }

  return slots;
}

export function isRangeWithinConfiguredWindows(params: {
  config: CourtAvailability;
  startAt: Date;
  endAt: Date;
}): boolean {
  const { config, startAt, endAt } = params;
  if (startAt.toDateString() !== endAt.toDateString()) {
    return false;
  }
  const dayRule = config.weeklyRules.find((rule) => rule.dayOfWeek === startAt.getDay());
  if (!dayRule || !dayRule.isEnabled) {
    return false;
  }

  const startMinutes = startAt.getHours() * 60 + startAt.getMinutes();
  const endMinutes = endAt.getHours() * 60 + endAt.getMinutes();
  return dayRule.windows.some((window) => {
    const windowStart = toMinutes(window.startTime);
    const windowEnd = toMinutes(window.endTime);
    return startMinutes >= windowStart && endMinutes <= windowEnd;
  });
}
