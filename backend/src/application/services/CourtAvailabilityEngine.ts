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

/**
 * Creates a Date object representing a specific time in a specific timezone.
 * Uses Intl to handle the timezone offset accurately without external libraries.
 */
function buildDateInTimezone(baseDate: Date, minutesFromStartOfDay: number, timezone: string): Date {
    const year = baseDate.getFullYear();
    const month = baseDate.getMonth() + 1;
    const day = baseDate.getDate();

    // Construct a date string in the target timezone format (equivalent to the desired wall-clock time)
    // We start by assuming this time is in UTC to get a stable base
    const hours = Math.floor(minutesFromStartOfDay / 60);
    const minutes = minutesFromStartOfDay % 60;

    const isoStr = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}T${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:00`;

    // Now we need to find how much we need to shift this UTC date to make it REALLY that time in the target timezone.
    // Hacky but robust for standard Node environments:
    const targetDate = new Date(isoStr + 'Z'); // Treat it as UTC first

    try {
        // Use Intl to find the real UTC date that would result in this local time in the destination
        const formatter = new Intl.DateTimeFormat('en-US', {
            timeZone: timezone,
            year: 'numeric',
            month: 'numeric',
            day: 'numeric',
            hour: 'numeric',
            minute: 'numeric',
            second: 'numeric',
            hour12: false,
        });

        // We find the difference by formatting our guess and seeing how far off it is
        const parts = formatter.formatToParts(targetDate);
        const map: any = {};
        parts.forEach(p => map[p.type] = p.value);

        const formattedDate = new Date(`${map.year}-${String(map.month).padStart(2, '0')}-${String(map.day).padStart(2, '0')}T${String(map.hour).padStart(2, '0')}:${String(map.minute).padStart(2, '0')}:00Z`);

        const diff = targetDate.getTime() - formattedDate.getTime();
        return new Date(targetDate.getTime() + diff);
    } catch (e) {
        // Fallback to UTC if timezone is invalid
        return targetDate;
    }
}

function getMinutesInTimezone(date: Date, timezone: string): number {
    try {
        const formatter = new Intl.DateTimeFormat('en-US', {
            timeZone: timezone,
            hour: 'numeric',
            minute: 'numeric',
            hour12: false,
        });
        const parts = formatter.formatToParts(date);
        const map: any = {};
        parts.forEach(p => map[p.type] = p.value);
        return Number(map.hour) * 60 + Number(map.minute);
    } catch (e) {
        return date.getUTCHours() * 60 + date.getUTCMinutes();
    }
}

export function generateDailySlots(params: {
  date: Date;
  config: CourtAvailability;
  confirmedReservations: CourtReservation[];
}): GeneratedSlot[] {
  const { date, config, confirmedReservations } = params;
  const dayOfWeek = date.getUTCDay();
  const dayRule = config.weeklyRules.find((rule) => rule.dayOfWeek === dayOfWeek);
  const now = new Date();

  const startHour = 0; // Changed from 6 to 0 to allow full day range
  const endHour = 24;   // Changed from 23 to 24
  const slotMinutes = config.slotDurationMinutes;
  const slots: GeneratedSlot[] = [];

  for (
    let current = startHour * 60;
    current + slotMinutes <= endHour * 60;
    current += slotMinutes
  ) {
    const startAt = buildDateInTimezone(date, current, config.timezone);
    const endAt = buildDateInTimezone(date, current + slotMinutes, config.timezone);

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
  
  // We use the start day in the court's timezone
  const dayOfWeek = startAt.getUTCDay(); 
  const dayRule = config.weeklyRules.find((rule) => rule.dayOfWeek === dayOfWeek);
  if (!dayRule || !dayRule.isEnabled) {
    return false;
  }

  const startMinutes = getMinutesInTimezone(startAt, config.timezone);
  const endMinutes = getMinutesInTimezone(endAt, config.timezone);
  
  return dayRule.windows.some((window) => {
    const windowStart = toMinutes(window.startTime);
    const windowEnd = toMinutes(window.endTime);
    return startMinutes >= windowStart && endMinutes <= windowEnd;
  });
}
