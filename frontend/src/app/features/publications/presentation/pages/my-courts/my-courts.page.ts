import { Component, OnDestroy, OnInit } from "@angular/core";
import { Observable, Subject, takeUntil } from "rxjs";
import { Court } from "../../../domain/entities/court.entity";
import { Sport } from "../../../domain/entities/sport.entity";
import { GetSportsUseCase } from "../../../application/use-cases/get-sports.use-case";
import { CourtManagementState } from "../../state/court-management.state";

@Component({
  selector: "app-my-courts",
  templateUrl: "./my-courts.page.html",
  styleUrls: ["./my-courts.page.scss"],
  standalone: false,
})
export class MyCourtsPage implements OnInit, OnDestroy {
  readonly courts$: Observable<Court[]> = this.courtManagementState.courts$;
  readonly sports$: Observable<Sport[]> = this.getSportsUseCase.execute();
  readonly isLoading$ = this.courtManagementState.isLoading$;
  readonly error$ = this.courtManagementState.error$;

  private readonly destroy$ = new Subject<void>();

  constructor(
    private readonly courtManagementState: CourtManagementState,
    private readonly getSportsUseCase: GetSportsUseCase,
  ) {}

  ngOnInit(): void {
    this.courtManagementState.loadMyCourts().pipe(takeUntil(this.destroy$)).subscribe();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  trackByCourtId(_index: number, court: Court): string {
    return court.id;
  }

  resolveSportNames(sportIds: string[], sports: Sport[]): string {
    if (!sportIds.length || !sports.length) {
      return "Sin deportes asociados";
    }

    const labels = sportIds
      .map((sportId) => sports.find((sport) => sport.id === sportId)?.name)
      .filter((name): name is string => Boolean(name));

    return labels.length > 0 ? labels.join(", ") : "Sin deportes asociados";
  }
}
