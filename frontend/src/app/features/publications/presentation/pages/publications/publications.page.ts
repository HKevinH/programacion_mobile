import { Component, OnDestroy, OnInit } from "@angular/core";
import { Observable, Subject, takeUntil } from "rxjs";
import { GetSportsUseCase } from "../../../application/use-cases/get-sports.use-case";
import { Court } from "../../../domain/entities/court.entity";
import { Sport } from "../../../domain/entities/sport.entity";
import { CourtDiscoverState } from "../../state/court-discover.state";

@Component({
  selector: "app-publications",
  templateUrl: "./publications.page.html",
  styleUrls: ["./publications.page.scss"],
  standalone: false,
})
export class PublicationsPage implements OnInit, OnDestroy {
  readonly sports$: Observable<Sport[]> = this.getSportsUseCase.execute();
  readonly courts$: Observable<Court[]> = this.courtDiscoverState.courts$;
  readonly isLoading$ = this.courtDiscoverState.isLoading$;
  readonly error$ = this.courtDiscoverState.error$;
  readonly profileHints$ = this.courtDiscoverState.profileHints$;
  readonly personalizationApplied$ = this.courtDiscoverState.personalizationApplied$;

  private readonly destroy$ = new Subject<void>();

  constructor(
    private readonly getSportsUseCase: GetSportsUseCase,
    private readonly courtDiscoverState: CourtDiscoverState,
  ) {}

  ngOnInit(): void {
    this.courtDiscoverState
      .loadDiscoverCourts({ limit: 20, radiusKm: 15, sort: "relevance" })
      .pipe(takeUntil(this.destroy$))
      .subscribe();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  trackByCourtId(_index: number, court: Court): string {
    return court.id;
  }

  getPrimaryImage(court: Court): string | null {
    return court.imageUrls.length > 0 ? court.imageUrls[0] : null;
  }

  resolveSportName(court: Court, sports: Sport[]): string {
    const firstSportId = court.sportIds[0];
    if (!firstSportId) {
      return "Sin deporte";
    }

    return sports.find((sport) => sport.id === firstSportId)?.name ?? "Sin deporte";
  }

  resolveLocationLabel(court: Court): string {
    if (typeof court.distanceKm === "number" && court.distanceKm >= 0) {
      return `${court.distanceKm.toFixed(1)} km de ti`;
    }
    return `${court.location.latitude.toFixed(3)}, ${court.location.longitude.toFixed(3)}`;
  }
}
