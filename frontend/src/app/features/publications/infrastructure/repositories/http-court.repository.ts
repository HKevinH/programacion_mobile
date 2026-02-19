import { Injectable } from "@angular/core";
import { map, Observable } from "rxjs";
import { ApiService } from "../../../../core/services/api.service";
import { ApiResponse } from "../../application/dtos/sport.dto";
import { CourtResponseDto } from "../../application/dtos/court.dto";
import { Court } from "../../domain/entities/court.entity";
import {
  CourtRepository,
  CreateCourtParams,
} from "../../domain/repositories/court.repository";
import { CourtMapper } from "../mappers/court.mapper";

@Injectable()
export class HttpCourtRepository extends CourtRepository {
  constructor(private readonly api: ApiService) {
    super();
  }

  create(params: CreateCourtParams): Observable<Court> {
    const formData = new FormData();
    formData.append("name", params.name);
    formData.append("description", params.description);
    formData.append("location", JSON.stringify(params.location));
    formData.append("sportIds", JSON.stringify(params.sportIds));
    formData.append("rentalPrice", String(params.rentalPrice));
    formData.append("allowsOnlinePayment", String(params.allowsOnlinePayment));
    params.images.forEach((image) => formData.append("images", image));

    return this.api
      .post<ApiResponse<CourtResponseDto>>("/courts/create", formData)
      .pipe(map((res) => CourtMapper.toDomainCourt(res.data)));
  }

  getMyCourts(): Observable<Court[]> {
    return this.api
      .get<ApiResponse<CourtResponseDto[]>>("/courts/me")
      .pipe(map((res) => res.data.map((court) => CourtMapper.toDomainCourt(court))));
  }

  getRecent(limit: number = 15): Observable<Court[]> {
    return this.api
      .get<ApiResponse<CourtResponseDto[]>>(`/courts/recent?limit=${limit}`)
      .pipe(map((res) => res.data.map((court) => CourtMapper.toDomainCourt(court))));
  }
}
