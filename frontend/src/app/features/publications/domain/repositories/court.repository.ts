import { Observable } from "rxjs";
import {
  Court,
  CourtAvailability,
  CourtAvailabilityConfig,
  CourtReview,
  CourtLocation,
  CourtReservation,
  CourtUsageMetrics,
  CourtReviewsResult,
} from "../entities/court.entity";

export interface CreateCourtParams {
  readonly name: string;
  readonly description: string;
  readonly location: CourtLocation;
  readonly address?: string;
  readonly sportIds: string[];
  readonly serviceIds?: string[];
  readonly rentalPrice: number;
  readonly allowsOnlinePayment: boolean;
  readonly images: File[];
}

export interface DiscoverCourtsResult {
  readonly courts: Court[];
  readonly personalizationApplied: boolean;
  readonly profileHints: {
    readonly missingSports: boolean;
    readonly missingLocation: boolean;
    readonly shouldSuggestProfileCompletion: boolean;
  };
}

export interface RecommendationChatResult {
  readonly message: string;
  readonly courts: Court[];
  readonly provider: "gemini" | "openrouter" | "none";
}

export interface UpdateCourtParams {
  id: string;
  name?: string;
  description?: string;
  location?: { latitude: number; longitude: number };
  address?: string;
  sportIds?: string[];
  serviceIds?: string[];
  rentalPrice?: number;
  allowsOnlinePayment?: boolean;
  isActive?: boolean;
  images?: File[];
}

export abstract class CourtRepository {
  abstract create(params: CreateCourtParams): Observable<Court>;
  abstract update(params: UpdateCourtParams): Observable<Court>;
  abstract getMyCourts(): Observable<Court[]>;
  abstract getRecent(limit?: number): Observable<Court[]>;
  abstract getDiscover(params?: {
    limit?: number;
    radiusKm?: number;
    sort?: "relevance" | "date";
    useAI?: boolean;
    sportId?: string;
    maxPrice?: number;
  }): Observable<DiscoverCourtsResult>;
  abstract chatRecommendations(input: {
    prompt: string;
    limit?: number;
    radiusKm?: number;
  }): Observable<RecommendationChatResult>;
  abstract getAvailability(courtId: string, date: string): Observable<CourtAvailability>;
  abstract reserveCourt(
    courtId: string,
    input: { startAt: string; endAt: string },
  ): Observable<CourtReservation>;
  abstract getMyReservations(courtId?: string): Observable<CourtReservation[]>;
  abstract getLandlordReservations(): Observable<CourtReservation[]>;
  abstract cancelReservation(reservationId: string): Observable<CourtReservation>;
  abstract acceptReservation(reservationId: string): Observable<CourtReservation>;
  abstract rejectReservation(reservationId: string): Observable<CourtReservation>;
  abstract submitReview(
    reservationId: string,
    input: { rating: number; comment?: string },
  ): Observable<CourtReview>;
  abstract getCourtReviews(courtId: string): Observable<CourtReviewsResult>;
  abstract updateAvailabilityConfig(
    courtId: string,
    input: {
      slotDurationMinutes: number;
      minReservationDurationMinutes: number;
      timezone: string;
      weeklyRules: {
        dayOfWeek: number;
        isEnabled: boolean;
        windows: { startTime: string; endTime: string }[];
      }[];
    },
  ): Observable<CourtAvailabilityConfig>;
  abstract getAvailabilityConfig(courtId: string): Observable<CourtAvailabilityConfig>;
  abstract getUsageMetrics(
    courtId: string,
    input: { from: string; to: string; groupBy?: "week" | "month" },
  ): Observable<CourtUsageMetrics>;
}
