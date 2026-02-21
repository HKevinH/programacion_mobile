import { Injectable } from '@angular/core';
import { Observable, throwError } from 'rxjs';
import { Sport } from '../../domain/entities/sport.entity';
import { CreateSportParams, SportRepository } from '../../domain/repositories/sport.repository';

@Injectable()
export class CreateSportUseCase {
  constructor(private readonly repository: SportRepository) {}

  execute(params: CreateSportParams): Observable<Sport> {
    const normalizedName = params.name.trim();
    if (normalizedName.length < 2) {
      return throwError(() => new Error('El nombre del deporte debe tener al menos 2 caracteres'));
    }

    if (!params.iconKey || params.iconKey.trim().length === 0) {
      return throwError(() => new Error('Debes seleccionar un icono para el deporte'));
    }

    return this.repository.create({
      ...params,
      name: normalizedName,
    });
  }
}
