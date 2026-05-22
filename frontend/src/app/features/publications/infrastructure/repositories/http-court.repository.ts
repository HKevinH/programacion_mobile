import { Injectable } from "@angular/core";
import { map, Observable } from "rxjs";
import { ApiService } from "../../../../core/services/api.service";
import { ApiResponse } from "../../application/dtos/sport.dto";
import {
  CourtAvailabilityConfigDto,
  CourtAvailabilityResponseDto,
  CourtReviewResponseDto,
  CourtReviewsResponseDto,
  CourtReservationResponseDto,
  CourtResponseDto,
  CourtUsageMetricsDto,
  DiscoverCourtsResponseDto,
  RecommendationChatResponseDto,
} from "../../application/dtos/court.dto";
import {
  Court,
  CourtAvailability,
  CourtAvailabilityConfig,
  CourtReview,
  CourtReviewsResult,
  CourtReservation,
  CourtUsageMetrics,
} from "../../domain/entities/court.entity";
import {
  CourtRepository,
  CreateCourtParams,
  UpdateCourtParams,
  DiscoverCourtsResult,
  RecommendationChatResult,
} from "../../domain/repositories/court.repository";
import { CourtMapper } from "../mappers/court.mapper";

@Injectable()
export class HttpCourtRepository extends CourtRepository {
  constructor(private readonly api: ApiService) {
    super();
  }

  create(params: CreateCourtParams): Observable<Court> {
    const formData = new FormData();
    formData.append("name", params.name);
    formData.append("description", params.description);
    formData.append("location", JSON.stringify(params.location));
    if (params.address) formData.append("address", params.address);
    formData.append("sportIds", JSON.stringify(params.sportIds));
    if (params.serviceIds) formData.append("serviceIds", JSON.stringify(params.serviceIds));
    formData.append("rentalPrice", String(params.rentalPrice));
    formData.append("allowsOnlinePayment", String(params.allowsOnlinePayment));
    params.images.forEach((image: File) => formData.append("images", image));

    return this.api
      .post<ApiResponse<CourtResponseDto>>("/courts/create", formData)
      .pipe(map((res) => CourtMapper.toDomainCourt(res.data)));
  }

  update(params: UpdateCourtParams): Observable<Court> {
    const formData = new FormData();
    if (params.name) formData.append("name", params.name);
    if (params.description) formData.append("description", params.description);
    if (params.location) formData.append("location", JSON.stringify(params.location));
    if (params.address) formData.append("address", params.address);
    if (params.sportIds) formData.append("sportIds", JSON.stringify(params.sportIds));
    if (params.serviceIds) formData.append("serviceIds", JSON.stringify(params.serviceIds));
    if (params.rentalPrice !== undefined) formData.append("rentalPrice", String(params.rentalPrice));
    if (params.allowsOnlinePayment !== undefined) formData.append("allowsOnlinePayment", String(params.allowsOnlinePayment));
    if (params.isActive !== undefined) formData.append("isActive", String(params.isActive));
    if (params.images) {
      params.images.forEach((image: File) => formData.append("images", image));
    }

    return this.api
      .put<ApiResponse<CourtResponseDto>>(`/courts/update/${params.id}`, formData)
      .pipe(map((res) => CourtMapper.toDomainCourt(res.data)));
  }

  getMyCourts(): Observable<Court[]> {
    return this.api
      .get<ApiResponse<CourtResponseDto[]>>("/courts/me")
      .pipe(map((res) => res.data.map((court) => CourtMapper.toDomainCourt(court))));
  }

  getRecent(limit: number = 15): Observable<Court[]> {
    return this.api
      .get<ApiResponse<CourtResponseDto[]>>(`/courts/recent?limit=${limit}`)
      .pipe(map((res) => res.data.map((court) => CourtMapper.toDomainCourt(court))));
  }

  getDiscover(params?: {
    limit?: number;
    radiusKm?: number;
    sort?: "relevance" | "date";
    useAI?: boolean;
    sportId?: string;
    maxPrice?: number;
  }): Observable<DiscoverCourtsResult> {
    const query = new URLSearchParams();
    if (params?.limit) query.set("limit", String(params.limit));
    if (params?.radiusKm) query.set("radiusKm", String(params.radiusKm));
    if (params?.sort) query.set("sort", params.sort);
    if (typeof params?.useAI === "boolean") query.set("useAI", String(params.useAI));
    if (params?.sportId) query.set("sportId", params.sportId);
    if (params?.maxPrice !== undefined) query.set("maxPrice", String(params.maxPrice));
    const queryString = query.toString();
    const endpoint = queryString.length > 0
      ? `/courts/discover?${queryString}`
      : "/courts/discover";

    return this.api
      .get<ApiResponse<DiscoverCourtsResponseDto>>(endpoint)
      .pipe(
        map((res) => ({
          courts: res.data.courts.map((court) => CourtMapper.toDomainCourt(court)),
          personalizationApplied: res.data.personalizationApplied,
          profileHints: res.data.profileHints,
        })),
      );
  }

  chatRecommendations(input: {
    prompt: string;
    limit?: number;
    radiusKm?: number;
  }): Observable<RecommendationChatResult> {
    return this.api
      .post<ApiResponse<RecommendationChatResponseDto>>(
        "/courts/recommendations/chat",
        input,
      )
      .pipe(
        map((res) => ({
          message: res.data.message,
          courts: res.data.courts.map((court) => CourtMapper.toDomainCourt(court)),
          provider: res.data.provider,
        })),
      );
  }

  getAvailability(courtId: string, date: string): Observable<CourtAvailability> {
    return this.api
      .get<ApiResponse<CourtAvailabilityResponseDto>>(
        `/courts/${courtId}/availability?date=${date}`,
      )
      .pipe(map((res) => CourtMapper.toDomainAvailability(res.data)));
  }

  reserveCourt(
    courtId: string,
    input: { startAt: string; endAt: string },
  ): Observable<CourtReservation> {
    return this.api
      .post<ApiResponse<CourtReservationResponseDto>>(
        `/courts/${courtId}/reservations`,
        input,
      )
      .pipe(map((res) => CourtMapper.toDomainReservation(res.data)));
  }

  getMyReservations(courtId?: string): Observable<CourtReservation[]> {
    const endpoint = courtId
      ? `/reservations/me?courtId=${encodeURIComponent(courtId)}`
      : "/reservations/me";

    return this.api
      .get<ApiResponse<CourtReservationResponseDto[]>>(endpoint)
      .pipe(map((res) => res.data.map((reservation) => CourtMapper.toDomainReservation(reservation))));
  }

  getLandlordReservations(): Observable<CourtReservation[]> {
    return this.api
      .get<ApiResponse<CourtReservationResponseDto[]>>("/courts/landlord/reservations")
      .pipe(map((res) => res.data.map((reservation) => CourtMapper.toDomainReservation(reservation))));
  }

  cancelReservation(reservationId: string): Observable<CourtReservation> {
    return this.api
      .post<ApiResponse<CourtReservationResponseDto>>(
        `/reservations/${reservationId}/cancel`,
        {},
      )
      .pipe(map((res) => CourtMapper.toDomainReservation(res.data)));
  }

  acceptReservation(reservationId: string): Observable<CourtReservation> {
    return this.api
      .post<ApiResponse<CourtReservationResponseDto>>(
        `/reservations/${reservationId}/accept`,
        {},
      )
      .pipe(map((res) => CourtMapper.toDomainReservation(res.data)));
  }

  rejectReservation(reservationId: string): Observable<CourtReservation> {
    return this.api
      .post<ApiResponse<CourtReservationResponseDto>>(
        `/reservations/${reservationId}/reject`,
        {},
      )
      .pipe(map((res) => CourtMapper.toDomainReservation(res.data)));
  }

  submitReview(
    reservationId: string,
    input: { rating: number; comment?: string },
  ): Observable<CourtReview> {
    return this.api
      .post<ApiResponse<CourtReviewResponseDto>>(
        `/reservations/${reservationId}/review`,
        input,
      )
      .pipe(map((res) => CourtMapper.toDomainReview(res.data)));
  }

  getCourtReviews(courtId: string): Observable<CourtReviewsResult> {
    return this.api
      .get<ApiResponse<CourtReviewsResponseDto>>(`/courts/${courtId}/reviews`)
      .pipe(map((res) => CourtMapper.toDomainReviewsResult(res.data)));
  }

  updateAvailabilityConfig(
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
  ): Observable<CourtAvailabilityConfig> {
    return this.api
      .put<ApiResponse<CourtAvailabilityConfigDto>>(`/courts/${courtId}/availability`, input)
      .pipe(map((res) => CourtMapper.toDomainAvailabilityConfig(res.data)));
  }

  getAvailabilityConfig(courtId: string): Observable<CourtAvailabilityConfig> {
    return this.api
      .get<ApiResponse<CourtAvailabilityConfigDto>>(`/courts/${courtId}/availability-config`)
      .pipe(map((res) => CourtMapper.toDomainAvailabilityConfig(res.data)));
  }

  getUsageMetrics(
    courtId: string,
    input: { from: string; to: string; groupBy?: "week" | "month" },
  ): Observable<CourtUsageMetrics> {
    const query = new URLSearchParams({
      from: input.from,
      to: input.to,
      ...(input.groupBy ? { groupBy: input.groupBy } : {}),
    });

    return this.api
      .get<ApiResponse<CourtUsageMetricsDto>>(`/courts/${courtId}/metrics?${query.toString()}`)
      .pipe(map((res) => CourtMapper.toDomainUsageMetrics(res.data)));
  }
}
