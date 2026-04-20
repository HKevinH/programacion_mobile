import { HttpClient } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { Observable, map } from "rxjs";
import { environment } from "../../../../../environments/environment";
import { CourtReservation } from "../../domain/entities/court.entity";

@Injectable({
  providedIn: "root",
})
export class CancelCourtReservationUseCase {
  private readonly apiUrl = `${environment.apiUrl}/reservations`;

  constructor(private readonly http: HttpClient) {}

  execute(reservationId: string): Observable<CourtReservation> {
    return this.http
      .post<{ success: boolean; data: any }>(`${this.apiUrl}/${reservationId}/cancel`, {})
      .pipe(
        map((response) => {
          const item = response.data;
          return {
            ...item,
            startAt: new Date(item.startAt),
            endAt: new Date(item.endAt),
            createdAt: new Date(item.createdAt),
            updatedAt: new Date(item.updatedAt),
            cancelledAt: item.cancelledAt ? new Date(item.cancelledAt) : null,
          } as CourtReservation;
        }),
      );
  }
}
