import { Injectable } from '@angular/core';
import { BehaviorSubject, EMPTY, Observable } from 'rxjs';
import { catchError, finalize, map, tap } from 'rxjs/operators';
import { CreateSportUseCase } from '../../application/use-cases/create-sport.use-case';
import { GetSportIconsUseCase } from '../../application/use-cases/get-sport-icons.use-case';
import { GetSportsUseCase } from '../../application/use-cases/get-sports.use-case';
import { Sport, SportIcon } from '../../domain/entities/sport.entity';

export interface SportManagementStateModel {
  readonly sports: Sport[];
  readonly icons: SportIcon[];
  readonly isLoading: boolean;
  readonly error: string | null;
  readonly successMessage: string | null;
}

const initialState: SportManagementStateModel = {
  sports: [],
  icons: [],
  isLoading: false,
  error: null,
  successMessage: null,
};

@Injectable()
export class SportManagementState {
  private readonly stateSubject = new BehaviorSubject<SportManagementStateModel>(initialState);
  readonly state$ = this.stateSubject.asObservable();

  readonly sports$ = this.state$.pipe(map(s => s.sports));
  readonly icons$ = this.state$.pipe(map(s => s.icons));
  readonly isLoading$ = this.state$.pipe(map(s => s.isLoading));
  readonly error$ = this.state$.pipe(map(s => s.error));
  readonly successMessage$ = this.state$.pipe(map(s => s.successMessage));

  constructor(
    private readonly createSportUseCase: CreateSportUseCase,
    private readonly getSportIconsUseCase: GetSportIconsUseCase,
    private readonly getSportsUseCase: GetSportsUseCase,
  ) {}

  loadSports(): Observable<Sport[]> {
    this.patchState({ isLoading: true, error: null, successMessage: null });
    return this.getSportsUseCase.execute().pipe(
      tap((sports) => this.patchState({ sports })),
      catchError((err) => {
        this.patchState({ error: this.extractError(err) });
        return EMPTY;
      }),
      finalize(() => this.patchState({ isLoading: false })),
    );
  }

  loadIconCatalog(): Observable<SportIcon[]> {
    this.patchState({ isLoading: true, error: null, successMessage: null });
    return this.getSportIconsUseCase.execute().pipe(
      tap((icons) => this.patchState({ icons })),
      catchError((err) => {
        this.patchState({ error: this.extractError(err) });
        return EMPTY;
      }),
      finalize(() => this.patchState({ isLoading: false })),
    );
  }

  createSport(name: string, iconKey: string): Observable<Sport> {
    this.patchState({ isLoading: true, error: null, successMessage: null });
    return this.createSportUseCase.execute({ name, iconKey }).pipe(
      tap((sport) => {
        this.patchState({
          sports: [sport, ...this.snapshot.sports],
          successMessage: 'Deporte creado exitosamente',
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

  private get snapshot(): SportManagementStateModel {
    return this.stateSubject.value;
  }

  private patchState(patch: Partial<SportManagementStateModel>): void {
    this.stateSubject.next({ ...this.snapshot, ...patch });
  }

  private extractError(err: unknown): string {
    if (err instanceof Error) {
      return err.message;
    }

    if (typeof err === 'object' && err !== null && 'error' in err) {
      const httpErr = err as { error?: { message?: string } };
      return httpErr.error?.message ?? 'Error desconocido';
    }

    return 'Error desconocido';
  }
}
