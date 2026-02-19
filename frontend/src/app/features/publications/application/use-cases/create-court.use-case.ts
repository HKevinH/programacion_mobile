import { Injectable } from "@angular/core";
import { Observable, throwError } from "rxjs";
import { Court } from "../../domain/entities/court.entity";
import {
  CourtRepository,
  CreateCourtParams,
} from "../../domain/repositories/court.repository";

@Injectable()
export class CreateCourtUseCase {
  constructor(private readonly repository: CourtRepository) {}

  execute(params: CreateCourtParams): Observable<Court> {
    if (!params.name || params.name.trim().length < 2) {
      return throwError(
        () => new Error("El nombre de la cancha debe tener al menos 2 caracteres"),
      );
    }

    if (!params.description || params.description.trim().length < 10) {
      return throwError(
        () =>
          new Error("La descripción de la cancha debe tener al menos 10 caracteres"),
      );
    }

    if (!params.sportIds || params.sportIds.length === 0) {
      return throwError(() => new Error("Debes seleccionar al menos un deporte"));
    }

    if (!Number.isFinite(params.rentalPrice) || params.rentalPrice <= 0) {
      return throwError(
        () => new Error("El precio de alquiler debe ser mayor que 0"),
      );
    }

    if (params.images.length > 5) {
      return throwError(
        () => new Error("Solo puedes subir hasta 5 fotos por cancha"),
      );
    }

    if (params.images.length < 1) {
      return throwError(
        () => new Error("Debes subir al menos 1 foto de la cancha"),
      );
    }

    return this.repository.create({
      ...params,
      name: params.name.trim(),
      description: params.description.trim(),
    });
  }
}
