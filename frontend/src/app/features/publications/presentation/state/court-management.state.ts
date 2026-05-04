import { Injectable } from "@angular/core";
import { BehaviorSubject, EMPTY, Observable } from "rxjs";
import { catchError, finalize, tap } from "rxjs/operators";
import { CreateCourtUseCase } from "../../application/use-cases/create-court.use-case";
import { UpdateCourtUseCase } from "../../application/use-cases/update-court.use-case";
import { GetMyCourtsUseCase } from "../../application/use-cases/get-my-courts.use-case";
import { Court, CourtLocation } from "../../domain/entities/court.entity";

export interface CourtManagementStateModel {
  readonly courts: Court[];
  readonly isLoading: boolean;
  readonly error: string | null;
  readonly successMessage: string | null;
}

const initialState: CourtManagementStateModel = {
  courts: [],
  isLoading: false,
  error: null,
  successMessage: null,
};

@Injectable()
export class CourtManagementState {
  private readonly stateSubject = new BehaviorSubject<CourtManagementStateModel>(
    initialState,
  );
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

  readonly successMessage$: Observable<string | null> = new Observable(
    (subscriber) => {
      this.state$.subscribe((state) => subscriber.next(state.successMessage));
    },
  );

  constructor(
    private readonly createCourtUseCase: CreateCourtUseCase,
    private readonly updateCourtUseCase: UpdateCourtUseCase,
    private readonly getMyCourtsUseCase: GetMyCourtsUseCase,
  ) {}

  loadMyCourts(): Observable<Court[]> {
    this.patchState({ isLoading: true, error: null, successMessage: null });
    return this.getMyCourtsUseCase.execute().pipe(
      tap((courts) => this.patchState({ courts })),
      catchError((err) => {
        this.patchState({ error: this.extractError(err) });
        return EMPTY;
      }),
      finalize(() => this.patchState({ isLoading: false })),
    );
  }

  createCourt(input: {
    name: string;
    description: string;
    location: CourtLocation;
    address?: string;
    sportIds: string[];
    serviceIds?: string[];
    rentalPrice: number;
    allowsOnlinePayment: boolean;
    images: File[];
  }): Observable<Court> {
    this.patchState({ isLoading: true, error: null, successMessage: null });
    return this.createCourtUseCase.execute(input).pipe(
      tap((court) => {
        this.patchState({
          courts: [court, ...this.snapshot.courts],
          successMessage: "Cancha registrada exitosamente",
        });
      }),
      catchError((err) => {
        this.patchState({ error: this.extractError(err) });
        throw err;
      }),
      finalize(() => this.patchState({ isLoading: false })),
    );
  }

  updateCourt(input: {
    id: string;
    name?: string;
    description?: string;
    location?: CourtLocation;
    address?: string;
    sportIds?: string[];
    serviceIds?: string[];
    rentalPrice?: number;
    allowsOnlinePayment?: boolean;
    isActive?: boolean;
    images?: File[];
  }): Observable<Court> {
    this.patchState({ isLoading: true, error: null, successMessage: null });
    return this.updateCourtUseCase.execute(input).pipe(
      tap((updatedCourt) => {
        this.patchState({
          courts: this.snapshot.courts.map((c) =>
            c.id === updatedCourt.id ? updatedCourt : c,
          ),
          successMessage: "Cancha actualizada exitosamente",
        });
      }),
      catchError((err) => {
        this.patchState({ error: this.extractError(err) });
        throw err;
      }),
      finalize(() => this.patchState({ isLoading: false })),
    );
  }

  clearMessages(): void {
    this.patchState({ error: null, successMessage: null });
  }

  private get snapshot(): CourtManagementStateModel {
    return this.stateSubject.value;
  }

  private patchState(patch: Partial<CourtManagementStateModel>): void {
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
