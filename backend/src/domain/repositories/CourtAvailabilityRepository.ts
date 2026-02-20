import { CourtAvailability } from "domain/entities/CourtAvailability";

export interface CourtAvailabilityRepository {
  findByCourtId(courtId: string): Promise<CourtAvailability | null>;
  save(config: CourtAvailability): Promise<void>;
}
