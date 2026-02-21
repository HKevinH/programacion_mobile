import { Court } from "domain/entities/Court";

export interface CourtRepository {
  save(court: Court): Promise<void>;
  findById(id: string): Promise<Court | null>;
  findByLandlordId(landlordId: string): Promise<Court[]>;
  findRecent(limit: number): Promise<Court[]>;
  findRecentActive(limit: number): Promise<Court[]>;
  findActiveBySports(sportIds: string[], limit: number): Promise<Court[]>;
  update(court: Court): Promise<void>;
}
