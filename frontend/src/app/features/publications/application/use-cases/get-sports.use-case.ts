import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Sport } from '../../domain/entities/sport.entity';
import { SportRepository } from '../../domain/repositories/sport.repository';

@Injectable()
export class GetSportsUseCase {
  constructor(private readonly repository: SportRepository) {}

  execute(): Observable<Sport[]> {
    return this.repository.getAll();
  }
}
