import { inject, injectable } from "tsyringe";
import { CourtUsageMetricsDTO } from "application/dto/CourtDTO";
import { CourtAvailability } from "domain/entities/CourtAvailability";
import { CourtReservationStatus } from "domain/entities/CourtReservation";
import {
  CourtNotFoundError,
  UserNotAuthorized,
  UserNotFoundError,
} from "domain/errors/DomainErrors";
import { CourtAvailabilityRepository } from "domain/repositories/CourtAvailabilityRepository";
import { CourtRepository } from "domain/repositories/CourtRepository";
import { CourtReservationRepository } from "domain/repositories/CourtReservationRepository";
import { UserRepository } from "domain/repositories/UserRepository";

function formatBucket(date: Date, groupBy: "week" | "month"): string {
  if (groupBy === "month") {
    return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}`;
  }
  const start = new Date(Date.UTC(date.getUTCFullYear(), 0, 1));
  const diffDays = Math.floor((date.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
  const week = Math.floor((diffDays + start.getUTCDay()) / 7) + 1;
  return `${date.getUTCFullYear()}-W${String(week).padStart(2, "0")}`;
}

@injectable()
export class GetCourtUsageMetricsUseCase {
  constructor(
    @inject("CourtRepository")
    private readonly courtRepository: CourtRepository,
    @inject("CourtAvailabilityRepository")
    private readonly courtAvailabilityRepository: CourtAvailabilityRepository,
    @inject("CourtReservationRepository")
    private readonly courtReservationRepository: CourtReservationRepository,
    @inject("UserRepository")
    private readonly userRepository: UserRepository,
  ) {}

  async execute(
    requesterUserId: string,
    input: { courtId: string; from: string; to: string; groupBy?: "week" | "month" },
  ): Promise<CourtUsageMetricsDTO> {
    const requester = await this.userRepository.findById(requesterUserId);
    if (!requester) {
      throw new UserNotFoundError(requesterUserId);
    }

    const court = await this.courtRepository.findById(input.courtId);
    if (!court) {
      throw new CourtNotFoundError(input.courtId);
    }
    if (court.landlordId !== requesterUserId) {
      throw new UserNotAuthorized(requesterUserId);
    }

    const fromDate = new Date(`${input.from}T00:00:00.000Z`);
    const toDate = new Date(`${input.to}T23:59:59.999Z`);
    const groupBy = input.groupBy ?? "week";

    const reservations = (
      await this.courtReservationRepository.findByCourtAndRange(
        input.courtId,
        fromDate,
        toDate,
        [CourtReservationStatus.CONFIRMED],
      )
    ).sort((a, b) => a.startAt.getTime() - b.startAt.getTime());

    const config =
      (await this.courtAvailabilityRepository.findByCourtId(input.courtId)) ??
      CourtAvailability.createDisabledDefault(input.courtId);

    let totalHoursBooked = 0;
    const byBucket = new Map<string, { reservationsCount: number; hoursBooked: number }>();
    const byDay = new Map<string, number>();
    const bySlot = new Map<string, number>();

    for (const reservation of reservations) {
      const hours = (reservation.endAt.getTime() - reservation.startAt.getTime()) / (1000 * 60 * 60);
      totalHoursBooked += hours;

      const bucket = formatBucket(reservation.startAt, groupBy);
      const bucketEntry = byBucket.get(bucket) ?? { reservationsCount: 0, hoursBooked: 0 };
      bucketEntry.reservationsCount += 1;
      bucketEntry.hoursBooked += hours;
      byBucket.set(bucket, bucketEntry);

      const dayKey = reservation.startAt.toISOString().slice(0, 10);
      byDay.set(dayKey, (byDay.get(dayKey) ?? 0) + 1);

      const slotKey = `${String(reservation.startAt.getUTCHours()).padStart(2, "0")}:00`;
      bySlot.set(slotKey, (bySlot.get(slotKey) ?? 0) + 1);
    }

    const daysInRange = Math.max(
      1,
      Math.ceil((toDate.getTime() - fromDate.getTime()) / (1000 * 60 * 60 * 24)) + 1,
    );
    const enabledHoursPerWeek = config.weeklyRules.reduce((sum, day) => {
      if (!day.isEnabled) {
        return sum;
      }
      return (
        sum +
        day.windows.reduce((daySum, window) => {
          const [startHour, startMinute] = window.startTime.split(":").map(Number);
          const [endHour, endMinute] = window.endTime.split(":").map(Number);
          return daySum + (endHour * 60 + endMinute - (startHour * 60 + startMinute)) / 60;
        }, 0)
      );
    }, 0);
    const enabledHoursInRange = (enabledHoursPerWeek / 7) * daysInRange;
    const occupancyRate =
      enabledHoursInRange > 0 ? Math.min(1, totalHoursBooked / enabledHoursInRange) : 0;

    const busiestDay = [...byDay.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
    const mostRequestedSlot = [...bySlot.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;

    return {
      courtId: input.courtId,
      from: input.from,
      to: input.to,
      groupBy,
      reservationsCount: reservations.length,
      totalHoursBooked: Number(totalHoursBooked.toFixed(2)),
      busiestDay,
      mostRequestedSlot,
      occupancyRate: Number(occupancyRate.toFixed(4)),
      periods: [...byBucket.entries()].map(([key, value]) => ({
        key,
        reservationsCount: value.reservationsCount,
        hoursBooked: Number(value.hoursBooked.toFixed(2)),
      })),
    };
  }
}
