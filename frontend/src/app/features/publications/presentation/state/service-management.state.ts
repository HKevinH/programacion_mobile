import { Injectable } from '@angular/core';
import { BehaviorSubject, EMPTY, Observable } from 'rxjs';
import { catchError, finalize, tap } from 'rxjs/operators';
import { CreateCourtServiceUseCase, GetCourtServicesUseCase, DeleteCourtServiceUseCase } from '../../application/use-cases/court-services.use-cases';
import { CourtService } from '../../domain/entities/court-service.entity';

export interface ServiceManagementStateModel {
  readonly services: CourtService[];
  readonly isLoading: boolean;
  readonly error: string | null;
  readonly successMessage: string | null;
}

const initialState: ServiceManagementStateModel = {
  services: [],
  isLoading: false,
  error: null,
  successMessage: null,
};

@Injectable()
export class ServiceManagementState {
  private readonly stateSubject = new BehaviorSubject<ServiceManagementStateModel>(initialState);
  readonly state$ = this.stateSubject.asObservable();

  readonly services$: Observable<CourtService[]> = new Observable((subscriber) => {
    this.state$.subscribe((state) => subscriber.next(state.services));
  });

  readonly isLoading$: Observable<boolean> = new Observable((subscriber) => {
    this.state$.subscribe((state) => subscriber.next(state.isLoading));
  });

  readonly error$: Observable<string | null> = new Observable((subscriber) => {
    this.state$.subscribe((state) => subscriber.next(state.error));
  });

  readonly successMessage$: Observable<string | null> = new Observable((subscriber) => {
    this.state$.subscribe((state) => subscriber.next(state.successMessage));
  });

  constructor(
    private readonly createServiceUseCase: CreateCourtServiceUseCase,
    private readonly getServicesUseCase: GetCourtServicesUseCase,
    private readonly deleteServiceUseCase: DeleteCourtServiceUseCase,
  ) {}

  loadServices(): Observable<CourtService[]> {
    this.patchState({ isLoading: true, error: null, successMessage: null });
    return this.getServicesUseCase.execute().pipe(
      tap((services) => this.patchState({ services })),
      catchError((err) => {
        this.patchState({ error: this.extractError(err) });
        return EMPTY;
      }),
      finalize(() => this.patchState({ isLoading: false })),
    );
  }

  createService(name: string, iconKey: string): Observable<CourtService> {
    this.patchState({ isLoading: true, error: null, successMessage: null });
    return this.createServiceUseCase.execute({ name, iconKey }).pipe(
      tap((service) => {
        this.patchState({
          services: [service, ...this.snapshot.services],
          successMessage: 'Servicio creado exitosamente',
        });
      }),
      catchError((err) => {
        this.patchState({ error: this.extractError(err) });
        throw err;
      }),
      finalize(() => this.patchState({ isLoading: false })),
    );
  }

  deleteService(id: string): Observable<void> {
    this.patchState({ isLoading: true, error: null, successMessage: null });
    return this.deleteServiceUseCase.execute(id).pipe(
      tap(() => {
        this.patchState({
          services: this.snapshot.services.filter(s => s.id !== id),
          successMessage: 'Servicio eliminado exitosamente',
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

  private get snapshot(): ServiceManagementStateModel {
    return this.stateSubject.value;
  }

  private patchState(patch: Partial<ServiceManagementStateModel>): void {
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
