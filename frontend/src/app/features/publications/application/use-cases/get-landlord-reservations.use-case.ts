import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { CourtReservation } from '../../domain/entities/court.entity';
import { CourtRepository } from '../../domain/repositories/court.repository';

@Injectable()
export class GetLandlordReservationsUseCase {
  constructor(private readonly courtRepository: CourtRepository) {}

  execute(): Observable<CourtReservation[]> {
    return this.courtRepository.getLandlordReservations();
  }
}
