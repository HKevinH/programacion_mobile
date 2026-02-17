import { Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { ApiService } from '../../../../core/services/api.service';
import {
  ApiResponse,
  SportIconDto,
  SportResponseDto,
} from '../../application/dtos/sport.dto';
import { Sport, SportIcon } from '../../domain/entities/sport.entity';
import {
  CreateSportParams,
  SportRepository,
} from '../../domain/repositories/sport.repository';
import { SportMapper } from '../mappers/sport.mapper';

@Injectable()
export class HttpSportRepository extends SportRepository {
  constructor(private readonly api: ApiService) {
    super();
  }

  getAll(): Observable<Sport[]> {
    return this.api
      .get<ApiResponse<SportResponseDto[]>>('/sports')
      .pipe(
        map((res) => res.data.map((sport) => SportMapper.toDomainSport(sport))),
      );
  }

  getIconCatalog(): Observable<SportIcon[]> {
    return this.api
      .get<ApiResponse<SportIconDto[]>>('/sports/icons')
      .pipe(
        map((res) => res.data.map((icon) => SportMapper.toDomainIcon(icon))),
      );
  }

  create(params: CreateSportParams): Observable<Sport> {
    return this.api
      .post<ApiResponse<SportResponseDto>>('/sports/create', params)
      .pipe(map((res) => SportMapper.toDomainSport(res.data)));
  }
}
