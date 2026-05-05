import { Injectable } from "@angular/core";
import { map, Observable } from "rxjs";
import { ApiService } from "../../../../core/services/api.service";
import { CourtServiceRepository } from "../../domain/repositories/court-service.repository";
import { CourtService } from "../../domain/entities/court-service.entity";
import { CreateCourtServiceDto, CourtServiceResponseDto, UpdateCourtServiceDto } from "../../application/dtos/court-service.dto";
import { ApiResponse } from "../../application/dtos/sport.dto";

@Injectable()
export class HttpCourtServiceRepository extends CourtServiceRepository {
    constructor(private readonly api: ApiService) {
        super();
    }

    getAll(): Observable<CourtService[]> {
        return this.api
            .get<ApiResponse<CourtServiceResponseDto[]>>("/services")
            .pipe(map((res) => res.data.map((dto) => this.toDomainService(dto))));
    }

    getById(id: string): Observable<CourtService> {
        return this.api
            .get<ApiResponse<CourtServiceResponseDto>>(`/services/${id}`)
            .pipe(map((res) => this.toDomainService(res.data)));
    }

    create(service: CreateCourtServiceDto): Observable<CourtService> {
        return this.api
            .post<ApiResponse<CourtServiceResponseDto>>("/services/create", service)
            .pipe(map((res) => this.toDomainService(res.data)));
    }

    update(service: UpdateCourtServiceDto): Observable<void> {
        return this.api
            .put<ApiResponse<void>>(`/services/update/${service.id}`, service)
            .pipe(map(() => void 0));
    }

    delete(id: string): Observable<void> {
        return this.api
            .delete<ApiResponse<void>>(`/services/delete/${id}`)
            .pipe(map(() => void 0));
    }

    private toDomainService(dto: CourtServiceResponseDto): CourtService {
        return {
            id: dto.id,
            name: dto.name,
            iconKey: dto.iconKey,
            isActive: dto.isActive,
            createdAt: new Date(dto.createdAt),
            updatedAt: new Date(dto.updatedAt),
        };
    }
}
