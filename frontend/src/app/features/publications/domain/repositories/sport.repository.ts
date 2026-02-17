import { Observable } from 'rxjs';
import { Sport, SportIcon } from '../entities/sport.entity';

export interface CreateSportParams {
  readonly name: string;
  readonly iconKey: string;
  readonly isActive?: boolean;
}

export abstract class SportRepository {
  abstract getAll(): Observable<Sport[]>;
  abstract getIconCatalog(): Observable<SportIcon[]>;
  abstract create(params: CreateSportParams): Observable<Sport>;
}
