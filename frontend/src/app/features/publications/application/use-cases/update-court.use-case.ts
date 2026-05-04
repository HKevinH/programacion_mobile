import { Injectable } from "@angular/core";
import { Observable } from "rxjs";
import { Court } from "../../domain/entities/court.entity";
import { CourtRepository } from "../../domain/repositories/court.repository";

export interface UpdateCourtParams {
  id: string;
  name?: string;
  description?: string;
  location?: { latitude: number; longitude: number };
  address?: string;
  sportIds?: string[];
  serviceIds?: string[];
  rentalPrice?: number;
  allowsOnlinePayment?: boolean;
  isActive?: boolean;
  images?: File[];
}

@Injectable()
export class UpdateCourtUseCase {
  constructor(private readonly courtRepository: CourtRepository) {}

  execute(params: UpdateCourtParams): Observable<Court> {
    return this.courtRepository.update(params);
  }
}
