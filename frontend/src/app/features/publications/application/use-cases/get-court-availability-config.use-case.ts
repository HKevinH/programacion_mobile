import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { CourtRepository } from '../../domain/repositories/court.repository';
import { CourtAvailabilityConfig } from '../../domain/entities/court.entity';

@Injectable()
export class GetCourtAvailabilityConfigUseCase {
  constructor(private readonly repository: CourtRepository) {}

  execute(courtId: string): Observable<CourtAvailabilityConfig> {
    return this.repository.getAvailabilityConfig(courtId);
  }
}
