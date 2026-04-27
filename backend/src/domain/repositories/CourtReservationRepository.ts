import {
  CourtReservation,
  CourtReservationStatus,
} from "domain/entities/CourtReservation";
import { CourtReservationEvent } from "domain/entities/CourtReservationEvent";

export interface CourtReservationRepository {
  save(reservation: CourtReservation): Promise<void>;
  update(reservation: CourtReservation): Promise<void>;
  findById(id: string): Promise<CourtReservation | null>;
  findByCourtAndRange(
    courtId: string,
    startAt: Date,
    endAt: Date,
    statuses?: CourtReservationStatus[],
  ): Promise<CourtReservation[]>;
  findByCourtAndDate(courtId: string, date: Date): Promise<CourtReservation[]>;
  findByCourtAndPeriod(courtId: string, from: Date, to: Date): Promise<CourtReservation[]>;
  findByAthleteId(
    athleteId: string,
    statuses?: CourtReservationStatus[],
  ): Promise<CourtReservation[]>;
  findByCourtIds(
    courtIds: string[],
    statuses?: CourtReservationStatus[],
  ): Promise<CourtReservation[]>;
  saveEvent(event: CourtReservationEvent): Promise<void>;
}
