import {
  CourtAvailabilityConfigDto,
  CourtAvailabilityResponseDto,
  CourtReviewResponseDto,
  CourtReviewDetailDto,
  CourtReviewsResponseDto,
  CourtReservationResponseDto,
  CourtResponseDto,
  CourtUsageMetricsDto,
} from "../../application/dtos/court.dto";
import {
  Court,
  CourtAvailability,
  CourtAvailabilityConfig,
  CourtReview,
  CourtReviewDetail,
  CourtReviewsResult,
  CourtReservation,
  CourtUsageMetrics,
  createCourt,
} from "../../domain/entities/court.entity";

export class CourtMapper {
  static toDomainCourt(dto: CourtResponseDto): Court {
    return createCourt({
      id: dto.id,
      landlordId: dto.landlordId,
      name: dto.name,
      description: dto.description,
      location: {
        latitude: dto.location.latitude,
        longitude: dto.location.longitude,
      },
      address: dto.address,
      sportIds: dto.sportIds,
      serviceIds: dto.serviceIds ?? [],
      rentalPrice: dto.rentalPrice,
      allowsOnlinePayment: dto.allowsOnlinePayment,
      imageUrls: dto.imageUrls ?? [],
      isActive: dto.isActive,
      distanceKm: dto.distanceKm ?? null,
      relevanceScore: dto.relevanceScore ?? 0,
      matchReason: dto.matchReason ?? "fallback_recent",
      reviewScore: dto.reviewScore ?? null,
      reviewCount: dto.reviewCount ?? 0,
      aiReason: dto.aiReason ?? null,
      aiScore: dto.aiScore ?? null,
      createdAt: new Date(dto.createdAt),
      updatedAt: new Date(dto.updatedAt),
    });
  }

  static toDomainAvailability(dto: CourtAvailabilityResponseDto): CourtAvailability {
    return {
      courtId: dto.courtId,
      date: dto.date,
      timezone: dto.timezone,
      slotDurationMinutes: dto.slotDurationMinutes,
      slots: dto.slots.map((slot) => ({
        startAt: new Date(slot.startAt),
        endAt: new Date(slot.endAt),
        status: slot.status,
      })),
    };
  }

  static toDomainReservation(dto: CourtReservationResponseDto): CourtReservation {
    return {
      id: dto.id,
      courtId: dto.courtId,
      courtName: dto.courtName,
      athleteId: dto.athleteId,
      athleteName: dto.athleteName,
      athletePhotoUrl: dto.athletePhotoUrl,
      startAt: new Date(dto.startAt),
      endAt: new Date(dto.endAt),
      status: dto.status,
      displayStatus: dto.displayStatus,
      hasReview: dto.hasReview ?? false,
      reviewRating: dto.reviewRating ?? null,
      reviewComment: dto.reviewComment ?? null,
      minCancellationHoursBefore: dto.minCancellationHoursBefore ?? 24,
      createdAt: new Date(dto.createdAt),
      updatedAt: new Date(dto.updatedAt),
      cancelledAt: dto.cancelledAt ? new Date(dto.cancelledAt) : null,
    };
  }

  static toDomainReview(dto: CourtReviewResponseDto): CourtReview {
    return {
      id: dto.id,
      reservationId: dto.reservationId,
      courtId: dto.courtId,
      athleteId: dto.athleteId,
      rating: dto.rating,
      comment: dto.comment,
      createdAt: new Date(dto.createdAt),
      updatedAt: new Date(dto.updatedAt),
    };
  }

  static toDomainReviewDetail(dto: CourtReviewDetailDto): CourtReviewDetail {
    return {
      id: dto.id,
      courtId: dto.courtId,
      athleteId: dto.athleteId,
      athleteName: dto.athleteName,
      rating: dto.rating,
      comment: dto.comment,
      createdAt: new Date(dto.createdAt),
    };
  }

  static toDomainReviewsResult(dto: CourtReviewsResponseDto): CourtReviewsResult {
    return {
      reviews: dto.reviews.map((review) => this.toDomainReviewDetail(review)),
      averageRating: dto.averageRating,
      reviewCount: dto.reviewCount,
    };
  }

  static toDomainAvailabilityConfig(dto: CourtAvailabilityConfigDto): CourtAvailabilityConfig {
    return {
      courtId: dto.courtId,
      slotDurationMinutes: dto.slotDurationMinutes,
      minReservationDurationMinutes: dto.minReservationDurationMinutes,
      minCancellationHoursBefore: dto.minCancellationHoursBefore,
      timezone: dto.timezone,
      weeklyRules: dto.weeklyRules,
      updatedAt: new Date(dto.updatedAt),
    };
  }

  static toDomainUsageMetrics(dto: CourtUsageMetricsDto): CourtUsageMetrics {
    return {
      courtId: dto.courtId,
      from: dto.from,
      to: dto.to,
      groupBy: dto.groupBy,
      reservationsCount: dto.reservationsCount,
      totalHoursBooked: dto.totalHoursBooked,
      busiestDay: dto.busiestDay,
      mostRequestedSlot: dto.mostRequestedSlot,
      occupancyRate: dto.occupancyRate,
      periods: dto.periods,
    };
  }
}
