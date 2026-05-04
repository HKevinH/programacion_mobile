import { CourtService } from "../entities/CourtService";

export interface CourtServiceRepository {
    save(service: CourtService): Promise<void>;
    findById(id: string): Promise<CourtService | null>;
    findByName(name: string): Promise<CourtService | null>;
    findAll(): Promise<CourtService[]>;
    delete(id: string): Promise<void>;
    update(service: CourtService): Promise<void>;
}
