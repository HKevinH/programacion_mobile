import { Component, OnDestroy, OnInit } from "@angular/core";
import { Observable, Subject, takeUntil } from "rxjs";
import { Sport } from "../../../domain/entities/sport.entity";
import { GetSportsUseCase } from "../../../application/use-cases/get-sports.use-case";
import { CourtManagementState } from "../../state/court-management.state";
import { CourtFormValue } from "../../components/court-form/court-form.component";

@Component({
  selector: "app-court-create",
  templateUrl: "./court-create.page.html",
  styleUrls: ["./court-create.page.scss"],
  standalone: false,
})
export class CourtCreatePage implements OnInit, OnDestroy {
  readonly sports$: Observable<Sport[]> = this.getSportsUseCase.execute();
  readonly isLoading$ = this.courtManagementState.isLoading$;
  readonly error$ = this.courtManagementState.error$;
  readonly successMessage$ = this.courtManagementState.successMessage$;

  private readonly destroy$ = new Subject<void>();

  constructor(
    private readonly getSportsUseCase: GetSportsUseCase,
    private readonly courtManagementState: CourtManagementState,
  ) {}

  ngOnInit(): void {}

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  createCourt(payload: CourtFormValue): void {
    this.courtManagementState
      .createCourt(payload)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        error: () => {
          // handled by state
        },
      });
  }
}
