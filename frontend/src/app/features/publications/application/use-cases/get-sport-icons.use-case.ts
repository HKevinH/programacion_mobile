import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { SportIcon } from '../../domain/entities/sport.entity';
import { SportRepository } from '../../domain/repositories/sport.repository';

@Injectable()
export class GetSportIconsUseCase {
  constructor(private readonly repository: SportRepository) {}

  execute(): Observable<SportIcon[]> {
    return this.repository.getIconCatalog();
  }
}
