import { Injectable } from "@angular/core";
import { Observable } from "rxjs";
import { CourtService } from "../../domain/entities/court-service.entity";
import { CourtServiceRepository } from "../../domain/repositories/court-service.repository";
import { CreateCourtServiceDto, UpdateCourtServiceDto } from "../dtos/court-service.dto";

@Injectable()
export class GetCourtServicesUseCase {
    constructor(private readonly repository: CourtServiceRepository) {}
    execute(): Observable<CourtService[]> {
        return this.repository.getAll();
    }
}

@Injectable()
export class CreateCourtServiceUseCase {
    constructor(private readonly repository: CourtServiceRepository) {}
    execute(service: CreateCourtServiceDto): Observable<CourtService> {
        return this.repository.create(service);
    }
}

@Injectable()
export class UpdateCourtServiceUseCase {
    constructor(private readonly repository: CourtServiceRepository) {}
    execute(service: UpdateCourtServiceDto): Observable<void> {
        return this.repository.update(service);
    }
}

@Injectable()
export class DeleteCourtServiceUseCase {
    constructor(private readonly repository: CourtServiceRepository) {}
    execute(id: string): Observable<void> {
        return this.repository.delete(id);
    }
}
