import { Injectable } from "@angular/core";
import { BehaviorSubject, EMPTY, Observable } from "rxjs";
import { catchError, finalize, tap } from "rxjs/operators";
import { GetRecentCourtsUseCase } from "../../application/use-cases/get-recent-courts.use-case";
import { Court } from "../../domain/entities/court.entity";

export interface CourtDiscoverStateModel {
  readonly courts: Court[];
  readonly isLoading: boolean;
  readonly error: string | null;
}

const initialState: CourtDiscoverStateModel = {
  courts: [],
  isLoading: false,
  error: null,
};

@Injectable()
export class CourtDiscoverState {
  private readonly stateSubject = new BehaviorSubject<CourtDiscoverStateModel>(initialState);
  readonly state$ = this.stateSubject.asObservable();

  readonly courts$: Observable<Court[]> = new Observable((subscriber) => {
    this.state$.subscribe((state) => subscriber.next(state.courts));
  });

  readonly isLoading$: Observable<boolean> = new Observable((subscriber) => {
    this.state$.subscribe((state) => subscriber.next(state.isLoading));
  });

  readonly error$: Observable<string | null> = new Observable((subscriber) => {
    this.state$.subscribe((state) => subscriber.next(state.error));
  });

  constructor(private readonly getRecentCourtsUseCase: GetRecentCourtsUseCase) {}

  loadRecentCourts(limit: number = 15): Observable<Court[]> {
    this.patchState({ isLoading: true, error: null });
    return this.getRecentCourtsUseCase.execute(limit).pipe(
      tap((courts) => this.patchState({ courts })),
      catchError((err) => {
        this.patchState({ error: this.extractError(err) });
        return EMPTY;
      }),
      finalize(() => this.patchState({ isLoading: false })),
    );
  }

  private get snapshot(): CourtDiscoverStateModel {
    return this.stateSubject.value;
  }

  private patchState(patch: Partial<CourtDiscoverStateModel>): void {
    this.stateSubject.next({ ...this.snapshot, ...patch });
  }

  private extractError(err: unknown): string {
    if (err instanceof Error) {
      return err.message;
    }

    if (typeof err === "object" && err !== null && "error" in err) {
      const httpErr = err as { error?: { message?: string } };
      return httpErr.error?.message ?? "Error desconocido";
    }

    return "Error desconocido";
  }
}
