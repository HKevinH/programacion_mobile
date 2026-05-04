import { Observable } from "rxjs";
import { CourtService } from "../entities/court-service.entity";
import { CreateCourtServiceDto, UpdateCourtServiceDto } from "../../application/dtos/court-service.dto";

export abstract class CourtServiceRepository {
    abstract getAll(): Observable<CourtService[]>;
    abstract getById(id: string): Observable<CourtService>;
    abstract create(service: CreateCourtServiceDto): Observable<CourtService>;
    abstract update(service: UpdateCourtServiceDto): Observable<void>;
    abstract delete(id: string): Observable<void>;
}
