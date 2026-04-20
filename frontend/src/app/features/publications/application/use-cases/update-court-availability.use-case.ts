import { Injectable } from "@angular/core";
import { Observable } from "rxjs";
import { CourtAvailabilityConfig } from "../../domain/entities/court.entity";
import { CourtRepository } from "../../domain/repositories/court.repository";

@Injectable()
export class UpdateCourtAvailabilityUseCase {
  constructor(private readonly repository: CourtRepository) {}

  execute(
    courtId: string,
    input: {
      slotDurationMinutes: number;
      minReservationDurationMinutes: number;
      minCancellationHoursBefore: number;
      timezone: string;
      weeklyRules: {
        dayOfWeek: number;
        isEnabled: boolean;
        windows: { startTime: string; endTime: string }[];
      }[];
    },
  ): Observable<CourtAvailabilityConfig> {
    return this.repository.updateAvailabilityConfig(courtId, input);
  }
}
