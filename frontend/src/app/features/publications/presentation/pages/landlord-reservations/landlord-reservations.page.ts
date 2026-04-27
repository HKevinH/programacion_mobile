import { Component, OnInit, OnDestroy } from "@angular/core";
import { Subject, takeUntil } from "rxjs";
import { LandlordReservationsState } from "../../state/landlord-reservations.state";
import { CourtReservation } from "../../../domain/entities/court.entity";

@Component({
  selector: "app-landlord-reservations",
  templateUrl: "./landlord-reservations.page.html",
  styleUrls: ["./landlord-reservations.page.scss"],
  standalone: false
})
export class LandlordReservationsPage implements OnInit, OnDestroy {
  reservations: CourtReservation[] = [];
  filteredReservations: CourtReservation[] = [];
  loading = false;
  error: string | null = null;
  activeSegment: 'pending' | 'confirmed' | 'all' = 'pending';

  private readonly destroy$ = new Subject<void>();

  constructor(public readonly state: LandlordReservationsState) {}

  ngOnInit(): void {
    this.state.state$.pipe(takeUntil(this.destroy$)).subscribe((s) => {
      this.reservations = s.reservations;
      this.loading = s.loading;
      this.error = s.error;
      this.applyFilter();
    });

    this.state.loadReservations();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  ionViewWillEnter(): void {
    this.state.loadReservations();
  }

  segmentChanged(event: any): void {
    this.activeSegment = event.detail.value;
    this.applyFilter();
  }

  doRefresh(event: any): void {
    this.state.loadReservations();
    setTimeout(() => event.target.complete(), 1000);
  }

  private applyFilter(): void {
    if (this.activeSegment === 'all') {
      this.filteredReservations = this.reservations;
    } else {
      this.filteredReservations = this.reservations.filter(r => r.status === this.activeSegment);
    }
  }

  getStatusLabel(status: string): string {
    switch (status) {
      case 'pending': return 'Pendiente';
      case 'confirmed': return 'Confirmada';
      case 'cancelled': return 'Cancelada';
      case 'rejected': return 'Rechazada';
      case 'expired': return 'Expirada';
      default: return status;
    }
  }

  getStatusColor(status: string): string {
    switch (status) {
      case 'pending': return 'warning';
      case 'confirmed': return 'success';
      case 'cancelled': return 'danger';
      case 'rejected': return 'danger';
      case 'expired': return 'medium';
      default: return 'medium';
    }
  }

  acceptReservation(id: string): void {
    this.state.acceptReservation(id);
  }

  rejectReservation(id: string): void {
    this.state.rejectReservation(id);
  }
}
