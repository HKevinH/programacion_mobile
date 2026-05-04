import { Injectable } from "@angular/core";
import { BehaviorSubject, EMPTY, Observable } from "rxjs";
import { catchError, finalize, map, tap } from "rxjs/operators";
import { GetDiscoverCourtsUseCase } from "../../application/use-cases/get-discover-courts.use-case";
import { Court } from "../../domain/entities/court.entity";

export interface CourtDiscoverStateModel {
  readonly courts: Court[];
  readonly personalizationApplied: boolean;
  readonly profileHints: {
    readonly missingSports: boolean;
    readonly missingLocation: boolean;
    readonly shouldSuggestProfileCompletion: boolean;
  };
  readonly isLoading: boolean;
  readonly error: string | null;
}

const initialState: CourtDiscoverStateModel = {
  courts: [],
  personalizationApplied: false,
  profileHints: {
    missingSports: false,
    missingLocation: false,
    shouldSuggestProfileCompletion: false,
  },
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

  readonly personalizationApplied$: Observable<boolean> = new Observable((subscriber) => {
    this.state$.subscribe((state) => subscriber.next(state.personalizationApplied));
  });

  readonly profileHints$: Observable<CourtDiscoverStateModel["profileHints"]> = new Observable((subscriber) => {
    this.state$.subscribe((state) => subscriber.next(state.profileHints));
  });

  readonly error$: Observable<string | null> = new Observable((subscriber) => {
    this.state$.subscribe((state) => subscriber.next(state.error));
  });

  constructor(private readonly getDiscoverCourtsUseCase: GetDiscoverCourtsUseCase) {}

  loadDiscoverCourts(params?: {
    limit?: number;
    radiusKm?: number;
    sort?: "relevance" | "date";
    useAI?: boolean;
    sportId?: string;
    maxPrice?: number;
  }): Observable<Court[]> {
    this.patchState({ isLoading: true, error: null });
    return this.getDiscoverCourtsUseCase.execute(params).pipe(
      tap((result) => this.patchState({
        courts: result.courts,
        personalizationApplied: result.personalizationApplied,
        profileHints: result.profileHints,
      })),
      map((result) => result.courts),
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
